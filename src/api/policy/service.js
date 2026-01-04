import Agent from '../../models/agent.js';
import User from '../../models/user.js';
import Account from '../../models/account.js';
import Category from '../../models/category.js';
import Carrier from '../../models/carrier.js';
import Policy from '../../models/policy.js';

export const processDataInDB = async (rows) => {
  try {
    for (const row of rows) {
      // 1. Agent Collection
      const agent = await Agent.findOneAndUpdate(
        { agentName: row.agent },
        { agentName: row.agent },
        { upsert: true, new: true }
      );

      // 2. User's Account Collection
      const account = await Account.findOneAndUpdate(
        { accountName: row.account_name },
        { accountName: row.account_name },
        { upsert: true, new: true }
      );

      // 3. User Collection
      const user = await User.findOneAndUpdate(
        { email: row.email },
        {
          firstname: row.firstname,
          dob: row.dob,
          address: row.address,
          phone: row.phone,
          state: row.state,
          zip: row.zip,
          gender: row.gender,
          userType: row.userType
        },
        { upsert: true, new: true }
      );

      // 4. Policy Category (LOB) Collection
      const category = await Category.findOneAndUpdate(
        { category_name: row.category_name },
        { category_name: row.category_name },
        { upsert: true, new: true }
      );

      // 5. Policy Carrier Collection
      const carrier = await Carrier.findOneAndUpdate(
        { company_name: row.company_name },
        { company_name: row.company_name },
        { upsert: true, new: true }
      );

      // 6. Policy Info Collection
      await Policy.create({
        policy_number: row.policy_number,
        policy_start_date: new Date(row.policy_start_date),
        policy_end_date: new Date(row.policy_end_date),
        categoryId: category._id,
        companyId: carrier._id,
        userId: user._id
      });
    }
  } catch (error) {
    throw new Error('Database Insertion Error: ' + error.message);
  }
};

export const getPolicyByUsername = async (name) => {
  try {
    const user = await User.findOne({ firstname: new RegExp(name, 'i') });
    if (!user) return [];

    return await Policy.find({ userId: user._id })
      .populate('categoryId')
      .populate('companyId')
      .populate('userId');
  } catch (error) {
    throw new Error('Search Query Error: ' + error.message);
  }
};

export const getAggregatedData = async (page = 1, limit = 10) => {
  try {
    const skip = (page - 1) * limit;

    const aggregationResult = await Policy.aggregate([
      {
        $group: {
          _id: "$userId",
          totalPolicies: { $sum: 1 },
          policies: { $push: "$$ROOT" }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails"
        }
      },
      { $unwind: "$userDetails" },
      {
        $facet: {
          totalCount: [{ $count: "count" }],
          results: [
            { $skip: skip },
            { $limit: limit },
            {
              $project: {
                _id: 0,
                userId: "$_id",
                totalPolicies: 1,
                user: "$userDetails",
                policies: 1
              }
            }
          ]
        }
      }
    ]);

    const totalCount = aggregationResult[0]?.totalCount[0]?.count || 0;
    const results = aggregationResult[0]?.results || [];

    return {
      totalCount,
      results
    };
  } catch (error) {
    throw new Error('Aggregation Error: ' + error.message);
  }
};