import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Download,
  Search,
  FileText,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  Wallet,
  Package,
  CheckCircle,
  Star,
  AlertTriangle,
  MessageSquare,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import StatusBadge from "../components/StatusBadge";
import CustomDatePicker from "../components/CustomDatePicker";
import { useAuth } from "../contexts/AuthContext";

interface DeliveryReport {
  trackingNumber: string;
  senderName: string;
  receiverName: string;
  status: string;
  receiverAddress?: {
    city?: string;
  };
}

interface CustomerReport {
  customerEmail: string;
  customerName: string;
  deliveries: number;
  totalSpent: number;
}

interface ReportSummary {
  totalIncome: number;
  pendingIncome: number;
  totalDeliveries: number;
  deliveredCount: number;
  byStatus: Record<string, number>;
  customers: CustomerReport[];
  totalFeedback: number;
  openFeedback: number;
  openIssues: number;
  averageRating: number;
}

interface FeedbackItem {
  id: number | string;
  customerName: string;
  customerEmail: string;
  type: string;
  rating?: number | null;
  subject: string;
  message: string;
  trackingNumber?: string | null;
  status: string;
  createdAt?: string;
}

const unwrap = (response: { data?: unknown }) => {
  const body = response?.data as { data?: unknown } | undefined;
  return body?.data !== undefined ? body.data : body;
};

const formatRupees = (value?: number | null) =>
  `₹${Number(value ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const typeBadgeClass = (type: string) => {
  const t = (type || "").toUpperCase();
  if (t.includes("ISSUE") || t.includes("COMPLAINT"))
    return "bg-red-50 text-red-600 border-red-100";
  if (t.includes("SUPPORT") || t.includes("HELP"))
    return "bg-amber-50 text-amber-600 border-amber-100";
  return "bg-blue-50 text-blue-600 border-blue-100";
};

const Stars = ({ rating }: { rating?: number | null }) => {
  if (!rating) return <span className="text-xs font-bold text-gray-300">No rating</span>;
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rated ${rating} of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-4 h-4 ${
            star <= Math.round(rating)
              ? "text-yellow-500 fill-yellow-500"
              : "text-gray-200 fill-gray-200"
          }`}
        />
      ))}
      <span className="ml-1 text-xs font-black text-blue-900">{Number(rating).toFixed(1)}</span>
    </span>
  );
};

const Reports = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAdmin, isSuperAdmin } = useAuth();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reportData, setReportData] = useState<DeliveryReport[]>([]);
  const [loading, setLoading] = useState(false);

  // Overview (income / customers / feedback) loaded on mount
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [resolvingId, setResolvingId] = useState<FeedbackItem["id"] | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedbackFilter, setFeedbackFilter] = useState(searchParams.get("feedback") ?? "ALL");
  const [reportStatusFilter, setReportStatusFilter] = useState(searchParams.get("status") ?? "ALL");

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const showDeliveriesByStatus = async (status: string) => {
    if (!isSuperAdmin) {
      navigate(status === "ALL" ? "/deliveries" : `/deliveries?status=${status}`);
      return;
    }
    // Super Admin oversight: filtered view in the report table below.
    setReportStatusFilter(status);
    setCurrentPage(1);
    if (reportData.length === 0) {
      setLoading(true);
      try {
        const end = new Date().toISOString().split("T")[0];
        const response = await api.get(
          `/admin/dashboard/deliveries/report?start=2000-01-01T00:00:00Z&end=${end}T23:59:59Z`,
        );
        const data = unwrap(response);
        setReportData(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load deliveries for this filter.");
      } finally {
        setLoading(false);
      }
    }
    scrollToSection("delivery-report");
  };


  const fetchOverview = useCallback(async () => {
    setOverviewLoading(true);
    const [summaryResult, feedbackResult] = await Promise.allSettled([
      api.get("/deliveries/reports/summary"),
      api.get("/feedback/admin"),
    ]);

    const failures: string[] = [];

    if (summaryResult.status === "fulfilled") {
      const data = unwrap(summaryResult.value);
      setSummary(data && typeof data === "object" ? (data as ReportSummary) : null);
    } else {
      console.error(summaryResult.reason);
      failures.push("income summary");
    }

    if (feedbackResult.status === "fulfilled") {
      const data = unwrap(feedbackResult.value);
      setFeedback(Array.isArray(data) ? (data as FeedbackItem[]) : []);
    } else {
      console.error(feedbackResult.reason);
      failures.push("feedback & issues");
    }

    if (failures.length > 0) {
      toast.error(
        `Could not load ${failures.join(" and ")}. The date-range report below still works.`,
      );
    }
    setOverviewLoading(false);
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    const status = searchParams.get("status");
    if (status && isSuperAdmin) {
      showDeliveriesByStatus(status);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResolve = async (item: FeedbackItem) => {
    setResolvingId(item.id);
    try {
      await api.put(`/feedback/admin/${item.id}/resolve`);
      toast.success("Marked as resolved");
      await fetchOverview();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Failed to resolve this item.");
    } finally {
      setResolvingId(null);
    }
  };

  const itemsPerPage = 10;

  const handleGenerateReport = async () => {
    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates.");
      return;
    }

    setLoading(true);
    try {
      const startFormatted = `${startDate}T00:00:00Z`;
      const endFormatted = `${endDate}T23:59:59Z`;

      const response = await api.get(
        `/admin/dashboard/deliveries/report?start=${startFormatted}&end=${endFormatted}`,
      );
      const data = unwrap(response);

      if (Array.isArray(data)) {
        setReportData(data);
        setCurrentPage(1); // Reset page on new data
        toast.success(`Generated report with ${data.length} records`);
      } else {
        setReportData([]);
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to generate report.");
    } finally {
      setLoading(false);
    }
  };


  const handleDownloadCSV = () => {
    if (reportData.length === 0) {
      toast.error("No data to export.");
      return;
    }

    const headers = ["Tracking ID", "Sender", "Receiver", "Status", "City"];
    const csvRows = [
      headers.join(","),
      ...reportData.map((row) =>
        [
          row.trackingNumber,
          `"${row.senderName}"`,
          `"${row.receiverName}"`,
          row.status,
          `"${row.receiverAddress?.city || "N/A"}"`,
        ].join(","),
      ),
    ];

    const csvString = csvRows.join("\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `SmartCourier_Report_${startDate}_to_${endDate}.csv`,
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Report exported to CSV");
  };

  // Pagination Logic (over the status-filtered report rows)
  const filteredReportData = reportData.filter(
    (row) => reportStatusFilter === "ALL" || row.status === reportStatusFilter,
  );
  const totalPages = Math.ceil(filteredReportData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredReportData.slice(indexOfFirstItem, indexOfLastItem);

  const visibleFeedback = feedback.filter((item) => {
    const resolved = (item.status || "").toUpperCase() === "RESOLVED";
    const isIssue = (item.type || "").toUpperCase().includes("ISSUE");
    if (feedbackFilter === "OPEN_ISSUES") return isIssue && !resolved;
    if (feedbackFilter === "RATED") return Boolean(item.rating);
    if (feedbackFilter === "OPEN") return !resolved;
    if (feedbackFilter === "RESOLVED") return resolved;
    return true;
  });

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const incomeCards = [
    {
      onClick: () => scrollToSection("customer-report"),
      label: "Total Income",
      value: formatRupees(summary?.totalIncome),
      icon: <IndianRupee className="w-6 h-6" />,
      accent: "bg-yellow-500 text-[#071a2a]",
    },
    {
      onClick: () => scrollToSection("customer-report"),
      label: "Pending Income",
      value: formatRupees(summary?.pendingIncome),
      icon: <Wallet className="w-6 h-6" />,
      accent: "bg-amber-50 text-amber-600 border border-amber-100",
    },
    {
      onClick: () => showDeliveriesByStatus("ALL"),
      label: "Deliveries",
      value: String(summary?.totalDeliveries ?? 0),
      icon: <Package className="w-6 h-6" />,
      accent: "bg-blue-50 text-blue-600 border border-blue-100",
    },
    {
      onClick: () => showDeliveriesByStatus("DELIVERED"),
      label: "Delivered",
      value: String(summary?.deliveredCount ?? 0),
      icon: <CheckCircle className="w-6 h-6" />,
      accent: "bg-emerald-50 text-emerald-600 border border-emerald-100",
    },
    {
      onClick: () => { setFeedbackFilter("RATED"); scrollToSection("feedback-section"); },
      label: "Avg Rating",
      value: summary?.averageRating
        ? `${Number(summary.averageRating).toFixed(1)} / 5`
        : "—",
      icon: <Star className="w-6 h-6" />,
      accent: "bg-yellow-50 text-yellow-600 border border-yellow-100",
    },
    {
      onClick: () => { setFeedbackFilter("OPEN_ISSUES"); scrollToSection("feedback-section"); },
      label: "Open Issues",
      value: String(summary?.openIssues ?? 0),
      icon: <AlertTriangle className="w-6 h-6" />,
      accent: "bg-red-50 text-red-600 border border-red-100",
    },
  ];

  const byStatusEntries = Object.entries(summary?.byStatus ?? {});

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Income overview */}
      <section>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          {incomeCards.map((card) => (
            <button
              key={card.label}
              type="button"
              title={`View ${card.label.toLowerCase()}`}
              onClick={card.onClick}
              className="bg-white rounded-[28px] shadow-xl border border-gray-100 p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-2xl cursor-pointer"
            >
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${card.accent}`}>
                {card.icon}
              </div>
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                {card.label}
              </p>
              <p className="text-2xl font-black text-blue-900 tracking-tight mt-1 break-words">
                {overviewLoading && !summary ? "…" : card.value}
              </p>
            </button>
          ))}
        </div>

        {byStatusEntries.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {byStatusEntries.map(([status, count]) => (
              <button
                key={status}
                type="button"
                aria-pressed={reportStatusFilter === status}
                title={`Show ${status.replace(/_/g, " ").toLowerCase()} deliveries`}
                onClick={() => showDeliveriesByStatus(status)}
                className={`border rounded-full px-4 py-1.5 text-xs font-black text-blue-900 shadow-sm transition-all hover:-translate-y-0.5 cursor-pointer ${reportStatusFilter === status ? "bg-yellow-500/20 border-yellow-500" : "bg-white border-gray-100"}`}
              >
                {status.replace(/_/g, " ")}{" "}
                <span className="text-yellow-600 ml-1">{count}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Customer report */}
      <section id="customer-report" className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-8 scroll-mt-28">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm border border-blue-100">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-blue-900 tracking-tighter">
              Customer Report
            </h3>
            <p className="text-gray-500 font-bold text-sm">
              Deliveries and total spend per customer.
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                {["Customer", "Email", "Deliveries", "Total Spent"].map((head, i) => (
                  <th
                    key={head}
                    className={`px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ${
                      i >= 2 ? "text-right" : ""
                    }`}
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {!summary?.customers?.length ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-500 text-sm font-medium">
                    {overviewLoading
                      ? "Loading customer report…"
                      : "No customer data available yet."}
                  </td>
                </tr>
              ) : (
                summary.customers.map((customer) => (
                  <tr
                    key={customer.customerEmail}
                    title={isSuperAdmin ? "View this customer's activity" : "View this customer in Users"}
                    onClick={() => navigate(isSuperAdmin
                      ? `/activity?search=${encodeURIComponent(customer.customerEmail)}`
                      : `/users?role=ROLE_CUSTOMER&search=${encodeURIComponent(customer.customerEmail)}`)}
                    className="hover:bg-blue-50/40 transition-all cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm font-black text-blue-900">
                      {customer.customerName || "—"}
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-gray-500">
                      {customer.customerEmail}
                    </td>
                    <td className="px-6 py-4 text-sm font-black text-blue-900 text-right">
                      {customer.deliveries}
                    </td>
                    <td className="px-6 py-4 text-sm font-black text-blue-900 text-right">
                      {formatRupees(customer.totalSpent)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Feedback & issues */}
      <section id="feedback-section" className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-8 scroll-mt-28">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-50 text-yellow-600 rounded-2xl shadow-sm border border-yellow-100">
              <MessageSquare className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-blue-900 tracking-tighter">
                Feedback &amp; Issues
              </h3>
              <p className="text-gray-500 font-bold text-sm">
                {summary
                  ? `${summary.totalFeedback} total · ${summary.openIssues} open`
                  : "What customers and agents are telling us."}
                {isSuperAdmin && " Resolving is handled by Admins."}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {[
            ["ALL", "All"],
            ["OPEN_ISSUES", "Open Issues"],
            ["OPEN", "Open"],
            ["RATED", "Rated Feedback"],
            ["RESOLVED", "Resolved"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={feedbackFilter === value}
              onClick={() => setFeedbackFilter(value)}
              className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${feedbackFilter === value ? "bg-blue-900 text-yellow-500 shadow-lg" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {visibleFeedback.length === 0 ? (
          <p className="py-10 text-center text-gray-500 text-sm font-medium">
            {overviewLoading ? "Loading feedback…" : feedback.length === 0 ? "No feedback or issues yet." : "No feedback matches this filter."}
          </p>
        ) : (
          <div className="space-y-4">
            {visibleFeedback.map((item) => {
              const resolved = (item.status || "").toUpperCase() === "RESOLVED";
              return (
                <article
                  key={item.id}
                  className="border border-gray-100 rounded-[28px] p-6 hover:bg-blue-50/30 transition-all"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span
                          className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${typeBadgeClass(item.type)}`}
                        >
                          {(item.type || "FEEDBACK").replace(/_/g, " ")}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest ${
                            resolved
                              ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                              : "bg-gray-50 text-gray-500 border-gray-100"
                          }`}
                        >
                          {item.status || "OPEN"}
                        </span>
                        <Stars rating={item.rating} />
                      </div>
                      <h4 className="text-lg font-black text-blue-900">{item.subject}</h4>
                      <p className="text-sm font-medium text-gray-600 mt-1 whitespace-pre-wrap">
                        {item.message}
                      </p>
                      <p className="text-xs font-bold text-gray-400 mt-3">
                        {item.customerName} · {item.customerEmail}
                        {item.trackingNumber && (
                          <>
                            {" · "}
                            <button
                              onClick={() => navigate(`/tracking/${item.trackingNumber}`)}
                              className="text-blue-600 hover:text-yellow-600 font-black"
                            >
                              #{item.trackingNumber}
                            </button>
                          </>
                        )}
                        {item.createdAt &&
                          ` · ${new Date(item.createdAt).toLocaleString("en-IN")}`}
                      </p>
                    </div>
                    {isAdmin && !isSuperAdmin && !resolved && (
                      <button
                        onClick={() => handleResolve(item)}
                        disabled={resolvingId === item.id}
                        className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-400 text-[#071a2a] font-black py-2.5 px-5 rounded-2xl shadow-lg transition-all disabled:opacity-60 shrink-0"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span className="uppercase tracking-widest text-[10px]">
                          {resolvingId === item.id ? "Resolving…" : "Resolve"}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Existing date-range delivery report */}
      <div id="delivery-report" className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-8 scroll-mt-28">
        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm border border-blue-100">
              <FileText className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-blue-900 tracking-tighter">
                Reports
              </h2>
              <p className="text-gray-500 font-bold">
                Choose dates to see and download reports.
              </p>
            </div>
          </div>
          <button
            onClick={handleDownloadCSV}
            className="flex items-center gap-2 bg-white hover:bg-gray-50 text-blue-900 border-2 border-gray-100 font-black py-3 px-6 rounded-2xl shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            <Download className="w-5 h-5" /> Export CSV
          </button>
        </div>

        <div className="flex flex-col lg:flex-row items-end gap-6 mb-10 bg-gray-50/50 p-6 rounded-[32px] border border-gray-100">
          <div className="flex-1 w-full">
            <CustomDatePicker
              label="Start Date"
              value={startDate}
              onChange={setStartDate}
              placeholder="Select start date"
            />
          </div>
          <div className="flex-1 w-full">
            <CustomDatePicker
              label="End Date"
              value={endDate}
              onChange={setEndDate}
              placeholder="Select end date"
            />
          </div>
          <button
            onClick={handleGenerateReport}
            disabled={loading}
            className="w-full lg:w-auto flex items-center justify-center gap-3 bg-yellow-500 hover:bg-yellow-400 text-[#071a2a] font-black py-4 px-10 rounded-2xl transition-all shadow-xl disabled:opacity-70 group"
          >
            {loading ? (
              <Search className="w-6 h-6 animate-spin" />
            ) : (
              <Search className="w-6 h-6 group-hover:scale-110 transition-transform" />
            )}
            <span className="uppercase tracking-widest text-xs">
              Generate Report
            </span>
          </button>
        </div>

        {/* Report Table */}
        <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Tracking ID
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Shipment Info
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Status
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    City
                  </th>
                  <th className="px-8 py-5 text-right pr-12 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredReportData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-gray-500 text-sm font-medium"
                    >
                      No data available. Generate a report to see results.
                    </td>
                  </tr>
                ) : (
                  currentItems.map((row, idx) => (
                    <tr
                      key={idx}
                      onClick={() => navigate(`/tracking/${row.trackingNumber}`)}
                      className="hover:bg-blue-50/40 transition-all cursor-pointer group"
                    >
                      <td className="px-8 py-6">
                        <span className="text-xl font-black text-blue-900 group-hover:text-yellow-500 transition-colors">
                          #{row.trackingNumber}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-1">
                          <p className="text-sm font-black text-blue-900">
                            {row.senderName}{" "}
                            <span className="text-yellow-500 mx-1">→</span>{" "}
                            {row.receiverName}
                          </p>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-8 py-6 text-sm font-bold text-gray-500">
                        {row.receiverAddress?.city || "N/A"}
                      </td>
                      <td className="px-8 py-6 text-right pr-12">
                        <button
                          type="button"
                          aria-label={`Open tracking for ${row.trackingNumber}`}
                          title="Open tracking details"
                          onClick={(e) => { e.stopPropagation(); navigate(`/tracking/${row.trackingNumber}`); }}
                          className="p-3 bg-white text-blue-900 rounded-2xl shadow-sm border border-gray-100 group-hover:bg-yellow-500 group-hover:border-yellow-500 group-hover:text-blue-900 transition-all cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="p-8 mt-4 border-t border-gray-50 flex justify-center bg-gray-50/30 rounded-b-xl">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 hover:bg-white rounded-lg disabled:opacity-30 transition-all text-[#071a2a]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                  <button
                    key={number}
                    onClick={() => paginate(number)}
                    className={`w-10 h-10 rounded-xl font-black text-sm transition-all ${
                      currentPage === number
                        ? "bg-yellow-500 text-[#071a2a] shadow-lg shadow-yellow-500/30"
                        : "bg-white text-gray-400 hover:bg-gray-100 border border-gray-200"
                    }`}
                  >
                    {number}
                  </button>
                ))}
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 hover:bg-white rounded-lg disabled:opacity-30 transition-all text-[#071a2a]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
