import Token from "../../models/queue/token.model.js";
import Department from "../../models/department/department.model.js";
import redis from "../../config/redisClient.js";


const getTodayDate = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};


export const getDepartmentQueueStatus = async (req, res) => {
  try {
    const today = getTodayDate();
    const { departmentId } = req.params;
    const cacheKey = `tv:dept:${departmentId}:${today.toISOString().slice(0, 10)}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return res.status(200).json(typeof cached === "string" ? JSON.parse(cached) : cached);
      }
    } catch {
      // ignore cache read errors
    }

    const [department, currentToken, waitingCount] = await Promise.all([
      Department.findById(departmentId).select("name isOpen").lean(),
      Token.findOne({
        department: departmentId,
        status: "CALLED",
        appointmentDate: today,
      })
        .sort({ updatedAt: -1 })
        .select("tokenNumber assignedDoctor")
        .populate("assignedDoctor", "name")
        .lean(),
      Token.countDocuments({
        department: departmentId,
        status: "WAITING",
        appointmentDate: today,
      }),
    ]);

    if (!department || !department.isOpen) {
      return res.status(404).json({
        message: "Department not available",
      });
    }

    const payload = {
      department: department.name,
      currentToken: currentToken
        ? {
            tokenNumber: currentToken.tokenNumber,
            doctor: currentToken.assignedDoctor?.name || null,
          }
        : null,
      waitingCount,
    };

    redis.set(cacheKey, JSON.stringify(payload), { ex: 5 }).catch(() => {});

    res.status(200).json(payload);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};


export const getAllDepartmentsStatus = async (req, res) => {
  try {
    const today = getTodayDate();
    const cacheKey = `tv:all:${today.toISOString().slice(0, 10)}`;

    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        return res.status(200).json(typeof cached === "string" ? JSON.parse(cached) : cached);
      }
    } catch {
      // ignore cache read errors
    }

    const [departments, tokenStats] = await Promise.all([
      Department.find({ isOpen: true }).select("_id name").lean(),
      Token.aggregate([
        {
          $match: {
            appointmentDate: today,
            status: { $in: ["CALLED", "WAITING"] },
          },
        },
        { $sort: { updatedAt: -1 } },
        {
          $group: {
            _id: "$department",
            waitingCount: {
              $sum: { $cond: [{ $eq: ["$status", "WAITING"] }, 1, 0] },
            },
            calledToken: {
              $first: {
                $cond: [{ $eq: ["$status", "CALLED"] }, "$tokenNumber", null],
              },
            },
          },
        },
      ]),
    ]);

    const statsMap = new Map(
      tokenStats.map((s) => [s._id.toString(), s])
    );

    const data = departments.map((dept) => {
      const stat = statsMap.get(dept._id.toString());
      return {
        departmentId: dept._id,
        departmentName: dept.name,
        currentToken: stat?.calledToken ?? null,
        waitingCount: stat?.waitingCount ?? 0,
      };
    });

    const payload = { data };
    redis.set(cacheKey, JSON.stringify(payload), { ex: 5 }).catch(() => {});

    res.status(200).json(payload);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};