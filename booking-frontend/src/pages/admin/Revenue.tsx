import React, { useState } from "react";
import { adminService } from "../../services/admin.service";
import { toast } from "react-hot-toast";
import {
  DollarSign,
  TrendingUp,
  Calendar,
  Download,
  Printer,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import * as XLSX from "xlsx";

const COLORS = ["#f59e0b", "#10b981", "#3b82f6", "#ef4444", "#8b5cf6"];

type ViewMode = "day" | "month" | "year";

const AdminRevenue: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [revenueData, setRevenueData] = useState<any>(null);

  const months = [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12",
  ];
  const years = [2023, 2024, 2025, 2026];

  const handleViewReport = async () => {
    setLoading(true);
    try {
      const res = await adminService.getRevenueByMonth(
        selectedYear,
        selectedMonth
      );
      setRevenueData(res.data);
    } catch (error) {
      toast.error("Không thể tải báo cáo");
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    if (!revenueData?.payments) {
      toast.error("Không có dữ liệu để xuất");
      return;
    }

    const exportData = revenueData.payments.map((payment: any) => ({
      "Ngày thanh toán": payment.paid_at
        ? new Date(payment.paid_at).toLocaleDateString("vi-VN")
        : "",
      "Mã lịch hẹn": payment.hoadon?.lich_hen?.ma_lich_hen || "N/A",
      "Khách hàng": payment.hoadon?.lich_hen?.khachhang?.ho_ten || "Khách lẻ",
      "Dịch vụ": payment.hoadon?.lich_hen?.dichvu?.ten_dich_vu || "N/A",
      "Số tiền": payment.so_tien || 0,
      "Phương thức": payment.phuong_thuc === "CASH" ? "Tiền mặt" : "MoMo",
      "Trạng thái": "Thành công",
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Doanh thu");
    XLSX.writeFile(wb, `doanh_thu_${selectedYear}_${selectedMonth}.xlsx`);
    toast.success("Xuất Excel thành công!");
  };

  // Dữ liệu theo ngày (từ payments)
  const prepareDailyData = () => {
    if (!revenueData?.payments) return [];
    const dailyMap: { [key: string]: number } = {};
    revenueData.payments.forEach((payment: any) => {
      const date = new Date(payment.paid_at).toLocaleDateString("vi-VN");
      dailyMap[date] = (dailyMap[date] || 0) + (payment.so_tien || 0);
    });
    return Object.entries(dailyMap).map(([date, revenue]) => ({
      date,
      revenue,
    }));
  };

  // Dữ liệu theo tháng (tổng hợp từ payments)
  const prepareMonthlyData = () => {
    if (!revenueData?.payments) return [];
    const monthlyMap: { [key: string]: number } = {};
    revenueData.payments.forEach((payment: any) => {
      const date = new Date(payment.paid_at);
      const monthKey = `${date.getMonth() + 1}/${date.getFullYear()}`;
      monthlyMap[monthKey] =
        (monthlyMap[monthKey] || 0) + (payment.so_tien || 0);
    });
    return Object.entries(monthlyMap).map(([month, revenue]) => ({
      month,
      revenue,
    }));
  };

  // Dữ liệu theo năm
  const prepareYearlyData = () => {
    if (!revenueData?.payments) return [];
    const yearlyMap: { [key: string]: number } = {};
    revenueData.payments.forEach((payment: any) => {
      const year = new Date(payment.paid_at).getFullYear();
      yearlyMap[year] = (yearlyMap[year] || 0) + (payment.so_tien || 0);
    });
    return Object.entries(yearlyMap).map(([year, revenue]) => ({
      year,
      revenue,
    }));
  };

  // Dữ liệu phương thức thanh toán
  const preparePaymentMethodData = () => {
    if (!revenueData?.payments) return [];
    const methodMap: { [key: string]: number } = {};
    revenueData.payments.forEach((payment: any) => {
      const method = payment.phuong_thuc === "CASH" ? "Tiền mặt" : "MoMo";
      methodMap[method] = (methodMap[method] || 0) + (payment.so_tien || 0);
    });
    return Object.entries(methodMap).map(([name, value]) => ({ name, value }));
  };

  const dailyData = prepareDailyData();
  const monthlyData = prepareMonthlyData();
  const yearlyData = prepareYearlyData();
  const paymentMethodData = preparePaymentMethodData();

  // Lấy dữ liệu theo chế độ xem
  // Lấy dữ liệu theo chế độ xem - ĐỒNG NHẤT KEY
  const getChartData = () => {
    switch (viewMode) {
      case "day":
        return dailyData.map((item) => ({
          label: item.date,
          value: item.revenue,
        }));
      case "month":
        return monthlyData.map((item) => ({
          label: item.month,
          value: item.revenue,
        }));
      case "year":
        return yearlyData.map((item) => ({
          label: item.year.toString(),
          value: item.revenue,
        }));
      default:
        return dailyData.map((item) => ({
          label: item.date,
          value: item.revenue,
        }));
    }
  };

  const getChartTitle = () => {
    switch (viewMode) {
      case "day":
        return "Doanh thu theo ngày";
      case "month":
        return "Doanh thu theo tháng";
      case "year":
        return "Doanh thu theo năm";
      default:
        return "Doanh thu theo ngày";
    }
  };

  const chartData: any[] = getChartData();
  const chartTitle = getChartTitle();

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">
            Báo cáo doanh thu
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Thống kê doanh thu theo tháng
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tháng
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            >
              {months.map((month, index) => (
                <option key={index + 1} value={index + 1}>
                  {month}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Năm
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleViewReport}
              className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-lg transition flex items-center gap-2 shadow-sm"
            >
              <TrendingUp size={16} /> Xem báo cáo
            </button>
            <button
              onClick={handleExportExcel}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg transition flex items-center gap-2 shadow-sm"
            >
              <Download size={16} /> Xuất Excel
            </button>
            <button
              onClick={() => window.print()}
              className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-2 rounded-lg transition flex items-center gap-2 shadow-sm"
            >
              <Printer size={16} /> In
            </button>
          </div>
        </div>
      </div>

      {revenueData && (
        <>
          {/* Thống kê nhanh */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-600">Tổng doanh thu</h3>
                <DollarSign className="text-green-500" size={24} />
              </div>
              <p className="text-3xl font-bold text-green-600">
                {revenueData.summary?.total_revenue?.toLocaleString()}đ
              </p>
              <p className="text-sm text-gray-500 mt-2">
                {revenueData.summary?.total} giao dịch
              </p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-600">Số đơn hàng</h3>
                <Calendar className="text-blue-500" size={24} />
              </div>
              <p className="text-3xl font-bold text-blue-600">
                {revenueData.summary?.total || 0}
              </p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-gray-600">Giá trị trung bình</h3>
                <TrendingUp className="text-purple-500" size={24} />
              </div>
              <p className="text-3xl font-bold text-purple-600">
                {Math.round(
                  (revenueData.summary?.total_revenue || 0) /
                    (revenueData.summary?.total || 1)
                ).toLocaleString()}
                đ
              </p>
            </div>
          </div>

          {/* Tab chuyển đổi chế độ xem */}
          <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("day")}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                  viewMode === "day"
                    ? "bg-amber-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <BarChart3 size={16} /> Theo ngày
              </button>
              <button
                onClick={() => setViewMode("month")}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                  viewMode === "month"
                    ? "bg-amber-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <BarChart3 size={16} /> Theo tháng
              </button>
              <button
                onClick={() => setViewMode("year")}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 transition ${
                  viewMode === "year"
                    ? "bg-amber-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <BarChart3 size={16} /> Theo năm
              </button>
            </div>
          </div>

          {/* Biểu đồ chính */}
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
            <h3 className="text-lg font-semibold text-stone-800 mb-4">
              📊 {chartTitle}
            </h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="label" />
                  <YAxis tickFormatter={(value) => `${value / 1000}k`} />
                  <Tooltip
                    formatter={(value) => `${Number(value).toLocaleString()}đ`}
                  />
                  <Legend />
                  <Bar
                    dataKey="value"
                    name="Doanh thu"
                    fill="#f59e0b"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-400">
                Chưa có dữ liệu
              </div>
            )}
          </div>

          {/* Biểu đồ tròn phương thức thanh toán */}
          {paymentMethodData.length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
              <h3 className="text-lg font-semibold text-stone-800 mb-4">
                🥧 Tỉ lệ phương thức thanh toán
              </h3>
              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                <ResponsiveContainer width={250} height={250}>
                  <PieChart>
                    <Pie
                      data={paymentMethodData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                      }
                    >
                      {paymentMethodData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) =>
                        `${Number(value).toLocaleString()}đ`
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {paymentMethodData.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      ></div>
                      <span className="text-sm text-gray-600">{item.name}</span>
                      <span className="text-sm font-semibold text-gray-800 ml-2">
                        {item.value.toLocaleString()}đ
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Bảng dữ liệu chi tiết */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">
                      Ngày
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">
                      Mã lịch
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">
                      Khách hàng
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500">
                      Dịch vụ
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">
                      Số tiền
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500">
                      PTTT
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500">
                      Trạng thái
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {revenueData.payments?.map((payment: any) => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm">
                        {payment.paid_at
                          ? new Date(payment.paid_at).toLocaleDateString(
                              "vi-VN"
                            )
                          : ""}
                      </td>
                      <td className="px-6 py-4 text-sm font-mono">
                        {payment.hoadon?.lich_hen?.ma_lich_hen || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {payment.hoadon?.lich_hen?.khachhang?.ho_ten ||
                          "Khách lẻ"}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {payment.hoadon?.lich_hen?.dichvu?.ten_dich_vu || "N/A"}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-green-600">
                        {payment.so_tien?.toLocaleString()}đ
                      </td>
                      <td className="px-6 py-4 text-center text-sm">
                        {payment.phuong_thuc === "CASH"
                          ? "💰 Tiền mặt"
                          : "📱 Momo"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                          ✅ Thành công
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminRevenue;
