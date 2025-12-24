import React, { useEffect, useState } from "react";
import {
  Table,
  Card,
  message,
  Spin,
  Button,
  Modal,
  Divider,
  Input,
  Select,
} from "antd";
import useUserStore from "../store/useUserStore";
import { getEmployeeListAPI, getUserListAPI } from "../api/staff";
import {
  getProfileReviewAPI,
  updateProfileReviewAPI,
  updateAccountAPI,
} from "../api/profile";
import "./StaffManagement.css";

const { TextArea } = Input;
const { Option } = Select;

const StaffManagement = () => {
  const { user: storeUser } = useUserStore();
  const [employees, setEmployees] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState({});
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [modalData, setModalData] = useState({
    original: {},
    changes: {},
    status: "PENDING",
    reason: "",
  });

  const [actionMode, setActionMode] = useState(null);
  const [role, setRole] = useState("");
  const [accessLevel, setAccessLevel] = useState("");
  const [reason, setReason] = useState("");

  // ✅ 职位对应权限等级
  const roleAccessMap = {
    // === 一级（系统级 / 管理层）===
    管理员: 1,
    院长: 1,
    副院长: 1,
    系统维护工程师: 1,
    网络工程师: 1,
    数据分析师: 1,
    信息科主任: 1,
    数据维护师: 1,
    信息管理员: 1,

    // === 二级（中层管理 / 科室负责人）===
    科室主任: 2,
    主任医师: 2,
    副主任医师: 2,
    实验室主任: 2,
    财务主管: 2,
    教授: 2,
    副教授: 2,

    // === 三级（普通医生 / 技师 / 专业岗位）===
    主治医生: 3,
    主治医师: 3,
    住院医师: 3,
    助理医师: 3,
    主刀医师: 3,
    医助: 3,
    急诊医师: 3,
    心内医师: 3,
    影像医师: 3,
    放射技师: 3,
    核磁技师: 3,
    CT技师: 3,
    B超医生: 3,
    药剂师: 3,
    主管药师: 3,
    药房管理员: 3,
    药师助理: 3,
    检验医师: 3,
    检验技师: 3,
    实验室助理: 3,
    化验员: 3,
    财务分析师: 3,
    预算专员: 3,
    会计: 3,
    出纳: 3,
    审计员: 3,
    康复医师: 3,
    物理治疗师: 3,
    康复治疗师: 3,
    麻醉师: 3,
    麻醉助理: 3,
    视光师: 3,
    听力技师: 3,
    皮肤治疗师: 3,
    防控专员: 3,
    ICU医生: 3,
    影像分析师: 3,
    病理技师: 3,
    实验助理: 3,

    // === 四级（护理岗位 / 辅助人员）===
    护士长: 4,
    护士: 4,
    急诊护士长: 4,
    康复护士: 4,
    助产士: 4,
    牙科助理: 4,
    手术助理: 4,

    // === 五级（非医务人员 / 其他）===
    普通职员: 6,
    实习医生: 6,
    研究员: 6,
  };

  const isEmployeeRecord = (record) =>
    record.accessLevel &&
    record.accessLevel !== 5 &&
    record.accessLevel >= 1 &&
    record.accessLevel <= 6;

  // ------------------- 数据加载 -------------------
  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      setLoading(true);

      const user = useUserStore.getState().user;
      if (!user) {
        message.error("无权访问该页面");
        setLoading(false);
        return;
      }

      const hasAccess = await useUserStore.getState().verifyAccess();
      if (!hasAccess) {
        message.error("权限已降低，无法访问该页面");
        setLoading(false);
        return;
      }

      try {
        const [empRes, userRes] = await Promise.all([
          getEmployeeListAPI(),
          getUserListAPI(),
        ]);
        if (!mounted) return;

        setEmployees(empRes || []);
        setUsers(userRes || []);

        const allUsers = [...(empRes || []), ...(userRes || [])];
        const reviewsMap = {};

        await Promise.all(
          allUsers.map(async (u) => {
            try {
              const r = await getProfileReviewAPI(u.username);
              if (r.success && r.data) {
                let parsedChanges = {};
                let parsedReason = "";
                const rawChanges =
                  r.data.changes_json || r.data.changes || null;
                if (rawChanges) {
                  const parsed =
                    typeof rawChanges === "string"
                      ? JSON.parse(rawChanges)
                      : rawChanges;
                  parsedReason = parsed.reason || "";
                  parsedChanges = { ...parsed };
                  delete parsedChanges.reason;
                }
                reviewsMap[u.username] = {
                  ...r.data,
                  parsedChanges,
                  parsedReason,
                };
              }
            } catch (err) {
              console.error(`获取 ${u.username} 审核信息失败:`, err);
            }
          })
        );
        if (!mounted) return;
        setReviews(reviewsMap);
      } catch (err) {
        console.error(err);
        message.error("获取人员信息失败");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
  }, []);

  // ------------------- 审核弹窗逻辑 -------------------
  if (loading)
    return (
      <div className="staff-loading">
        <Spin tip="加载中..." />
      </div>
    );

  if (!storeUser || storeUser.accessLevel !== 1)
    return <div className="no-access">⛔ 无权限访问该页面</div>;

  const openReviewModal = (record) => {
    const review = reviews[record.username];
    if (!review) {
      message.info("该用户暂无审核信息");
      return;
    }

    const original = isEmployeeRecord(record)
      ? employees.find((e) => e.username === record.username)
      : users.find((u) => u.username === record.username);

    // 自动根据职位填充角色和权限
    const defaultPosition =
      review.parsedChanges.position || original.position || "";
    const defaultAccessLevel = roleAccessMap[defaultPosition] || "";

    setModalData({
      original: original || {},
      changes: review.parsedChanges || {},
      status: review.status,
      reason: review.parsedReason || "",
    });

    setRole(defaultPosition); // ✅ 默认角色
    setAccessLevel(String(defaultAccessLevel)); // ✅ 默认权限等级
    setReason("");
    setActionMode(null);
    setModalVisible(true);
  };

  const handleReviewAction = (action) => {
    const username = modalData.original.username;
    if (!username) return message.error("未找到该用户信息");

    if (action === "APPROVED") {
      setActionMode("approve");
    } else if (action === "REJECTED") {
      setActionMode("reject");
    }
  };

  const submitApproval = async () => {
    if (!role || !accessLevel)
      return message.warning("请完整选择角色与权限等级");

    const username = modalData.original.username;
    try {
      await updateProfileReviewAPI(username, {
        status: "APPROVED",
        completed_at: new Date().toISOString(),
      });

      const record = isEmployeeRecord(modalData.original)
        ? employees.find((e) => e.username === username)
        : users.find((u) => u.username === username);

      if (!record) throw new Error("未找到用户");
      console.log("modaldata", modalData.changes);
      const updateData = {
        ...modalData.changes,
        role: role,
        position: role, // 更新职位
        accessLevel, // 更新权限等级
      };
      console.log("updateData", updateData);
      await updateAccountAPI(record.id, updateData);

      // ---------------- 同步更新本地数组 ----------------
      if (isEmployeeRecord(modalData.original)) {
        setEmployees((prev) =>
          prev.map((e) =>
            e.username === username ? { ...e, ...updateData } : e
          )
        );
      } else {
        setUsers((prev) =>
          prev.map((u) =>
            u.username === username ? { ...u, ...updateData } : u
          )
        );
      }

      // 如果是当前登录用户，更新 store
      if (storeUser && storeUser.username === username) {
        useUserStore.getState().updateUser({
          ...storeUser,
          ...updateData,
        });
        message.info("🔄 当前登录信息已同步更新");
      }

      // 更新 reviews 状态
      setReviews((prev) => ({
        ...prev,
        [username]: {
          ...prev[username],
          status: "APPROVED",
          completed_at: new Date().toISOString(),
        },
      }));

      message.success("审核通过并更新成功 ✅");
      setModalVisible(false);
    } catch (err) {
      console.error(err);
      message.error("提交失败");
    }
  };

  const submitRejection = async () => {
    if (!reason.trim()) return message.warning("请填写拒绝原因");

    const username = modalData.original.username;
    try {
      await updateProfileReviewAPI(username, {
        status: "REJECTED",
        completed_at: new Date().toISOString(),
        changes: JSON.stringify({
          ...modalData.changes,
          reason,
        }),
      });

      message.success("已拒绝修改申请 ❌");
      setModalVisible(false);

      setReviews((prev) => ({
        ...prev,
        [username]: {
          ...prev[username],
          status: "REJECTED",
          completed_at: new Date().toISOString(),
          parsedReason: reason,
        },
      }));
    } catch (err) {
      console.error(err);
      message.error("提交失败");
    }
  };

  // ------------------- 表格定义 -------------------
  const fieldLabels = {
    username: "用户名",
    phone: "手机号",
    hospital: "医院",
    department: "科室",
    position: "职位",
  };

  const renderFieldValue = (value) =>
    value != null && value !== "" ? String(value) : "未填写";

  const renderReviewButton = (record) => {
    const review = reviews[record.username];
    if (!review) return <span>暂无</span>;
    const color =
      review.status === "PENDING"
        ? "orange"
        : review.status === "APPROVED"
        ? "green"
        : "red";
    return (
      <Button
        style={{ backgroundColor: color, color: "#fff" }}
        onClick={() => openReviewModal(record)}
      >
        {review.status === "PENDING"
          ? "待审核"
          : review.status === "APPROVED"
          ? "通过"
          : "拒绝"}
      </Button>
    );
  };

  const employeeColumns = [
    { title: "姓名", dataIndex: "name", key: "name" },
    { title: "用户名", dataIndex: "username", key: "username" },
    { title: "手机号", dataIndex: "phone", key: "phone" },
    { title: "医院", dataIndex: "hospital", key: "hospital" },
    { title: "科室", dataIndex: "department", key: "department" },
    { title: "职位", dataIndex: "position", key: "position" },
    { title: "权限等级", dataIndex: "accessLevel", key: "accessLevel" },
    {
      title: "员工描述",
      dataIndex: "accessDescription",
      key: "accessDescription",
    },
    {
      title: "状态",
      dataIndex: "isActive",
      key: "isActive",
      render: (v) => (v ? "在职" : "离职"),
    },
    {
      title: "审核",
      key: "review",
      render: (_, record) => renderReviewButton(record),
    },
  ];

  const userColumns = [
    { title: "姓名", dataIndex: "name", key: "name" },
    { title: "用户名", dataIndex: "username", key: "username" },
    { title: "手机号", dataIndex: "phone", key: "phone" },
    { title: "所属医院", dataIndex: "hospital", key: "hospital" },
    { title: "科室", dataIndex: "department", key: "department" },
    { title: "房间号", dataIndex: "roomNumber", key: "roomNumber" },
    { title: "床位号", dataIndex: "bedNumber", key: "bedNumber" },
    {
      title: "审核",
      key: "review",
      render: (_, record) => renderReviewButton(record),
    },
  ];

  return (
    <div className="staff-container">
      <Card title="👨‍⚕️ 医院职工列表" className="staff-card">
        <Table
          columns={employeeColumns}
          dataSource={employees}
          rowKey="id"
          pagination={{ pageSize: 5 }}
          bordered
        />
      </Card>

      <Card title="👤 普通用户列表" className="staff-card">
        <Table
          columns={userColumns}
          dataSource={users}
          rowKey="id"
          pagination={{ pageSize: 5 }}
          bordered
        />
      </Card>

      {/* 审核弹窗 */}
      <Modal
        open={modalVisible}
        title="审核详情"
        onCancel={() => {
          setModalVisible(false);
          setActionMode(null);
        }}
        footer={null}
        width={800}
      >
        <div style={{ display: "flex", gap: 40, fontSize: 22 }}>
          {[
            ["原信息", modalData.original],
            ["修改后", modalData.changes],
          ].map(([label, data]) => (
            <div key={label} style={{ flex: 1 }}>
              <h3 style={{ textAlign: "center" }}>{label}</h3>
              <Divider />
              {Object.keys(fieldLabels).map((key) => (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 8,
                  }}
                >
                  <span style={{ fontWeight: "bold" }}>
                    {fieldLabels[key]}：
                  </span>
                  <span>{renderFieldValue(data[key])}</span>
                </div>
              ))}
            </div>
          ))}
        </div>

        <Divider />

        <div style={{ fontSize: "17px", marginBottom: 10 }}>
          <b>审核状态：</b>
          {modalData.status === "PENDING"
            ? "待审核"
            : modalData.status === "APPROVED"
            ? "审核通过"
            : "审核拒绝"}
        </div>

        {modalData.status === "REJECTED" && modalData.reason && (
          <div
            style={{
              backgroundColor: "#fff5f5",
              border: "1px solid #ffccc7",
              borderRadius: 6,
              padding: 10,
              marginBottom: 15,
            }}
          >
            <b>拒绝原因：</b>
            <span style={{ color: "#d4380d" }}>{modalData.reason}</span>
          </div>
        )}

        {/* 待审核操作按钮 */}
        {modalData.status === "PENDING" && actionMode === null && (
          <div style={{ textAlign: "right" }}>
            <Button
              danger
              onClick={() => handleReviewAction("REJECTED")}
              style={{ marginRight: 16 }}
            >
              拒绝
            </Button>
            <Button
              type="primary"
              onClick={() => handleReviewAction("APPROVED")}
            >
              通过
            </Button>
          </div>
        )}

        {/* 审核通过操作 */}
        {modalData.status === "PENDING" && actionMode === "approve" && (
          <div>
            <div style={{ textAlign: "right", marginBottom: 8 }}>
              <Button type="text" danger onClick={() => setActionMode(null)}>
                关闭
              </Button>
            </div>
            <div style={{ textAlign: "right" }}>
              <Select
                style={{ width: 180, marginRight: 8 }}
                value={role}
                onChange={(value) => {
                  setRole(value);
                  setAccessLevel(String(roleAccessMap[value] || ""));
                }}
                placeholder="选择角色"
              >
                {Object.keys(roleAccessMap).map((r) => (
                  <Option key={r} value={r}>
                    {r}
                  </Option>
                ))}
              </Select>
              <Select
                style={{ width: 160, marginRight: 8 }}
                value={accessLevel}
                onChange={setAccessLevel}
                placeholder="选择权限等级"
              >
                {[1, 2, 3, 4].map((lvl) => (
                  <Option key={lvl} value={String(lvl)}>
                    {lvl}
                  </Option>
                ))}
              </Select>
              <Button
                type="primary"
                disabled={!role || !accessLevel}
                onClick={submitApproval}
              >
                提交
              </Button>
            </div>
          </div>
        )}

        {/* 拒绝操作 */}
        {modalData.status === "PENDING" && actionMode === "reject" && (
          <div>
            <div style={{ textAlign: "right", marginBottom: 8 }}>
              <Button type="text" danger onClick={() => setActionMode(null)}>
                关闭
              </Button>
            </div>
            <TextArea
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="请输入拒绝原因"
            />
            <div style={{ textAlign: "right", marginTop: 10 }}>
              <Button
                type="primary"
                disabled={!reason.trim()}
                onClick={submitRejection}
              >
                提交
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default StaffManagement;
