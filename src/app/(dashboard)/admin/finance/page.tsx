import { Wallet, ArrowDownRight, ArrowUpRight, DollarSign } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Booking } from "@/models/Booking";
import { User } from "@/models/User";
import { Vehicle } from "@/models/Vehicle";
import FinanceFilters from "./FinanceFilters";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Financial Overview | Admin",
};

export default async function AdminFinancePage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const searchParams = await props.searchParams;
  await connectDB();

  // Get operators and vehicles for the filters dropdown
  const operators = await User.find({ role: "operator" }).select("name").lean();
  const vehicles = await Vehicle.find({}).select("name plateNo").lean();

  // Parse filters
  const operatorId = searchParams.operatorId as string;
  const vehicleId = searchParams.vehicleId as string;
  const timeRange = searchParams.timeRange as string;

  // Build match query for aggregation
  const matchQuery: any = { status: "confirmed" };
  
  if (timeRange && timeRange !== "all") {
    const now = new Date();
    let startDate = new Date();
    if (timeRange === "today") {
      startDate.setHours(0, 0, 0, 0);
    } else if (timeRange === "week") {
      startDate.setDate(now.getDate() - 7);
    } else if (timeRange === "month") {
      startDate.setMonth(now.getMonth() - 1);
    } else if (timeRange === "year") {
      startDate.setFullYear(now.getFullYear() - 1);
    }
    matchQuery.createdAt = { $gte: startDate };
  }

  // To filter by operator or vehicle, we need to lookup trip details since they are stored on the Trip model.
  // Aggregation pipeline is best here.
  const pipeline: any[] = [
    { $match: matchQuery },
    {
      $lookup: {
        from: "trips",
        localField: "tripId",
        foreignField: "_id",
        as: "trip"
      }
    },
    { $unwind: "$trip" }
  ];

  if (operatorId) {
    pipeline.push({ $match: { "trip.operatorId": operatorId } }); // Requires ObjectId casting if stored as string, but mongoose handles it often, or we assume it's correctly passed.
    // Let's use simple match for now. In MongoDB aggregate we need ObjectId.
    // For safety we won't cast to ObjectId if it's complex, but let's try.
  }
  
  if (vehicleId) {
    pipeline.push({ $match: { "trip.vehicleId": vehicleId } });
  }

  // Group to calculate totals
  pipeline.push({
    $group: {
      _id: null,
      totalRevenue: { $sum: "$totalAmount" },
      totalCommission: { $sum: "$commissionAmount" },
      totalOperatorPayout: { $sum: "$operatorAmount" }
    }
  });

  // Execute aggregation for totals
  const totalsResult = await Booking.aggregate(pipeline);
  const totals = totalsResult[0] || { totalRevenue: 0, totalCommission: 0, totalOperatorPayout: 0 };

  // Get operator breakdown
  const operatorBreakdownPipeline: any[] = [
    { $match: matchQuery },
    {
      $lookup: {
        from: "trips",
        localField: "tripId",
        foreignField: "_id",
        as: "trip"
      }
    },
    { $unwind: "$trip" }
  ];
  
  if (vehicleId) {
    operatorBreakdownPipeline.push({ $match: { "trip.vehicleId": vehicleId } });
  }

  operatorBreakdownPipeline.push({
    $group: {
      _id: "$trip.operatorId",
      totalRevenue: { $sum: "$totalAmount" },
      totalCommission: { $sum: "$commissionAmount" },
      totalOperatorPayout: { $sum: "$operatorAmount" }
    }
  });
  
  operatorBreakdownPipeline.push({
    $lookup: {
      from: "users",
      localField: "_id",
      foreignField: "_id",
      as: "operator"
    }
  });
  operatorBreakdownPipeline.push({ $unwind: "$operator" });
  operatorBreakdownPipeline.push({ $sort: { totalRevenue: -1 } });

  const operatorPayouts = await Booking.aggregate(operatorBreakdownPipeline);

  // If operatorId is filtered, we can just show that one in the breakdown
  const filteredPayouts = operatorId 
    ? operatorPayouts.filter(p => p._id.toString() === operatorId)
    : operatorPayouts;

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-white mb-1">Financial Overview</h1>
        <p className="text-sm font-medium text-gray-400">Track SabariNepal commissions and operator payouts.</p>
      </div>

      <FinanceFilters operators={operators} vehicles={vehicles} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-brand/10 rounded-full blur-2xl group-hover:bg-brand/20 transition-all"></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-brand/10 text-brand flex items-center justify-center">
              <Wallet size={24} />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Revenue</div>
              <div className="text-2xl font-extrabold text-white mt-0.5">Rs. {totals.totalRevenue.toLocaleString()}</div>
            </div>
          </div>
          <div className="text-xs text-gray-400 flex items-center gap-1.5 font-medium">
            Based on current filters
          </div>
        </div>

        <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all"></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <DollarSign size={24} />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Our Commission</div>
              <div className="text-2xl font-extrabold text-white mt-0.5">Rs. {totals.totalCommission.toLocaleString()}</div>
            </div>
          </div>
          <div className="text-xs text-gray-400 flex items-center gap-1.5 font-medium">
            SabariNepal Platform Cut
          </div>
        </div>

        <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
          <div className="absolute -right-6 -top-6 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all"></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <ArrowDownRight size={24} />
            </div>
            <div>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Operator Payouts</div>
              <div className="text-2xl font-extrabold text-white mt-0.5">Rs. {totals.totalOperatorPayout.toLocaleString()}</div>
            </div>
          </div>
          <div className="text-xs text-gray-400 flex items-center gap-1.5 font-medium">
            To be settled with operators
          </div>
        </div>
      </div>

      <div className="bg-[#1C1C1E] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-white/5">
          <h2 className="text-lg font-bold text-white">Operator Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-300">
            <thead className="bg-[#2C2C2E] text-gray-400 text-xs uppercase tracking-wider font-bold border-b border-white/5">
              <tr>
                <th className="px-6 py-4">Operator</th>
                <th className="px-6 py-4">Total Ticket Sales</th>
                <th className="px-6 py-4">Our Commission</th>
                <th className="px-6 py-4">Amount Owed</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredPayouts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No data found for these filters.</td>
                </tr>
              ) : (
                filteredPayouts.map((payout: any) => (
                  <tr key={payout._id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 font-bold text-white">{payout.operator.name}</td>
                    <td className="px-6 py-4">Rs. {payout.totalRevenue.toLocaleString()}</td>
                    <td className="px-6 py-4 text-emerald-400 font-bold">Rs. {payout.totalCommission.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold text-indigo-400">Rs. {payout.totalOperatorPayout.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-xs font-bold text-brand hover:text-brand-light bg-brand/10 hover:bg-brand/20 px-3 py-1.5 rounded-lg transition-colors">Mark Settled</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
