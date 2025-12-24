import React, { useEffect, useState, useCallback } from "react";
import {
  Card,
  Button,
  Table,
  DatePicker,
  InputNumber,
  Select,
  message,
  Spin,
  Modal,
  Input,
  TimePicker,
} from "antd";
import dayjs from "dayjs";
import useUserStore from "../store/useUserStore";
import { getEmployeeListAPI } from "../api/staff";
import { getHospitalListAPI } from "../api/hospital";
import "./SchedulePage.css";

const { Option } = Select;

const shiftTimeRange = {
  morning: { start: 7, end: 12 }, // 07:00 ~ 12:00
  afternoon: { start: 13, end: 18 }, // 13:00 ~ 18:00
  evening: { start: 19, end: 23 }, // 19:00 ~ 23:00
};

const SchedulePage = () => {
  const { user } = useUserStore();
  const isAdmin = user?.accessLevel === 1;

  const [loading, setLoading] = useState(false);
  const [schedules, setSchedules] = useState([]);
  const [selectedWeek, setSelectedWeek] = useState(dayjs());
  const [formVisible, setFormVisible] = useState(false);

  const [hospitalList, setHospitalList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [doctorList, setDoctorList] = useState([]);

  const [leaveModalVisible, setLeaveModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [leaveReason, setLeaveReason] = useState("");
  const [reviewReason, setReviewReason] = useState("");

  const [currentSchedule, setCurrentSchedule] = useState({
    hospital: "",
    department: "",
    doctorId: "",
    date: null,
    shiftType: "morning",
    startTime: null,
    endTime: null,
    maxSlots: 20,
    note: "",
  });

  /** 获取医院列表（管理员使用） */
  const fetchHospitalList = useCallback(async () => {
    try {
      const res = await getHospitalListAPI();
      const list = Array.isArray(res) ? res : [];
      const filtered = isAdmin
        ? list.filter((h) => h.hospitalName === user.hospital)
        : list;
      setHospitalList(filtered);
    } catch (err) {
      console.error(err);
      message.error("获取医院列表失败");
    }
  }, [isAdmin, user]);

  /** 获取医生列表 */
  const fetchDoctorList = useCallback(
    async (hospital = "", department = "") => {
      try {
        const res = await getEmployeeListAPI();
        let list = Array.isArray(res) ? res : [];

        if (isAdmin) {
          list = list.filter((d) => d.hospital === user.hospital);
        }

        if (hospital) list = list.filter((d) => d.hospital === hospital);
        if (department) list = list.filter((d) => d.department === department);
        setDoctorList(list);
      } catch (err) {
        console.error(err);
        message.error("获取医生列表失败");
      }
    },
    [isAdmin, user]
  );

  /** 获取排班 */
  const fetchSchedules = useCallback(
    async (doctorId = "", useRange = false) => {
      setLoading(true);
      try {
        const targetDoctor = doctorId || user.id;

        let url = `http://localhost:8080/api/schedule?doctorId=${targetDoctor}`;
        if (useRange) {
          const start = selectedWeek.startOf("week").format("YYYY-MM-DD");
          const end = selectedWeek.endOf("week").format("YYYY-MM-DD");
          url += `&start=${start}&end=${end}`;
        }

        const res = await fetch(url);

        if (!res.ok) throw new Error("获取失败");

        const data = await res.json();

        console.log("data", data);
        // 排序逻辑：按日期 -> 时段 -> 开始时间
        const order = { morning: 1, afternoon: 2, evening: 3 };
        const sorted = [...data].sort((a, b) => {
          if (a.date !== b.date) {
            return new Date(a.date) - new Date(b.date);
          }
          if (a.shiftType !== b.shiftType) {
            return (order[a.shiftType] || 99) - (order[b.shiftType] || 99);
          }
          return (
            new Date(`1970-01-01T${a.startTime}`) -
            new Date(`1970-01-01T${b.startTime}`)
          );
        });

        setSchedules(Array.isArray(sorted) ? sorted : []);
      } catch (err) {
        console.error(err);
        message.error("获取排班失败");
      } finally {
        setLoading(false);
      }
    },
    [selectedWeek, user]
  );

  /** 获取当前用户详细信息（非管理员使用） */
  const fetchCurrentProfile = useCallback(async () => {
    if (!user || isAdmin) return;
    try {
      const res = await fetch(
        `http://localhost:8080/api/profile/id?id=${user.id}`
      );
      const data = await res.json();
      if (!data.success) {
        message.error(data.message || "获取个人信息失败");
        return;
      }

      const profile = data.data;
      setCurrentSchedule((prev) => ({
        ...prev,
        name: profile.name,
        hospital: profile.hospital || "",
        department: profile.department || "",
        doctorId: profile.id || "",
      }));
    } catch (err) {
      console.error(err);
      message.error("获取个人信息失败");
    }
  }, [user, isAdmin]);

  /** 初始化 */
  useEffect(() => {
    if (!user) return;
    if (isAdmin) {
      fetchHospitalList();
    } else {
      fetchSchedules();
    }
  }, [user, isAdmin, fetchHospitalList, fetchSchedules]);

  /** 管理员切换医生或周时拉取排班 */
  useEffect(() => {
    if (isAdmin && currentSchedule.doctorId) {
      fetchSchedules(currentSchedule.doctorId);
    }
  }, [isAdmin, currentSchedule.doctorId, selectedWeek, fetchSchedules]);

  /** 选时段后自动填充开始/结束时间 */
  useEffect(() => {
    const range = shiftTimeRange[currentSchedule.shiftType];
    if (range) {
      setCurrentSchedule((prev) => ({
        ...prev,
        startTime: `${range.start.toString().padStart(2, "0")}:00`,
        endTime: `${range.end.toString().padStart(2, "0")}:00`,
      }));
    }
  }, [currentSchedule.shiftType]);

  /** 打开新增/编辑表单 */
  /** 打开新增/编辑表单 */
  const openForm = (record = null) => {
    if (record) {
      // 编辑模式：填充完整数据
      setCurrentSchedule({
        ...record,
        hospital: record.hospital || user.hospital || "",
        department: record.department || "",
        doctorId: record.doctorId || "",
        name: record.doctorName || "",
      });
    } else {
      // 新增模式
      const defaultDept = isAdmin ? currentSchedule.department : "";
      const defaultDoctor = isAdmin ? currentSchedule.doctorId : user.id;

      setCurrentSchedule({
        hospital: isAdmin ? user.hospital : "",
        department: defaultDept,
        doctorId: defaultDoctor,
        date: null,
        shiftType: "morning",
        startTime: null,
        endTime: null,
        maxSlots: 20,
        note: "",
        name: isAdmin ? "" : user.name || "",
      });

      if (isAdmin && defaultDept) {
        // 弹窗显示前，确保 departmentList 和 doctorList 已经正确渲染
        const hospitalDepartments = hospitalList
          .filter((h) => h.hospitalName === user.hospital)
          .flatMap((h) => h.department);
        setDepartmentList(hospitalDepartments);

        fetchDoctorList(user.hospital, defaultDept);
      }

      if (!isAdmin) {
        fetchCurrentProfile();
      }
    }

    setFormVisible(true);
  };

  /** 保存排班 */
  const handleSave = async () => {
    if (!currentSchedule.date) return message.warning("请选择日期");
    if (!currentSchedule.startTime || !currentSchedule.endTime)
      return message.warning("请选择时间段");
    if (isAdmin && !currentSchedule.doctorId)
      return message.warning("请选择医生");

    const payload = {
      doctorId: isAdmin ? currentSchedule.doctorId : user.id,
      date: currentSchedule.date,
      shiftType: currentSchedule.shiftType,
      startTime: currentSchedule.startTime,
      endTime: currentSchedule.endTime,
      maxSlots: currentSchedule.maxSlots,
      note: currentSchedule.note || "",
      department: currentSchedule.department || user.department,
    };

    try {
      const url = currentSchedule.id
        ? `http://localhost:8080/api/schedule/${currentSchedule.id}`
        : "http://localhost:8080/api/schedule/create";

      const method = currentSchedule.id ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const msg = currentSchedule.id ? "修改失败" : "保存失败";
        throw new Error(msg);
      }

      message.success(currentSchedule.id ? "排班修改成功" : "排班新增成功");
      setFormVisible(false);
      fetchSchedules(isAdmin ? currentSchedule.doctorId : user.id);
    } catch (err) {
      console.error(err);
      message.error("保存失败");
    }
  };

  /** 请假 */
  const handleLeave = (record) => {
    if (!record) return;

    // 允许 active 和 rejected 状态申请请假
    if (record.status !== "active" && record.status !== "rejected") return;

    setSelectedRecord(record);

    // 初始化请假原因，如果是被驳回的记录，可以附带上次被驳回的note
    setLeaveReason(record.status === "rejected" ? "" : "");

    setLeaveModalVisible(true);
  };

  const [reviewModalVisible, setReviewModalVisible] = useState(false);

  const handleReview = (record) => {
    setSelectedRecord(record);
    setReviewModalVisible(true);
  };

  const submitReview = async (id, approve) => {
    if (!approve && !reviewReason.trim()) {
      return message.warning("请填写驳回原因");
    }

    try {
      const res = await fetch(
        `http://localhost:8080/api/schedule/leave-review/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            approved: approve,
            reviewNote: reviewReason.trim() || "",
          }),
        }
      );
      if (!res.ok) throw new Error();
      message.success(approve ? "已批准请假" : "已驳回请假");

      // ✅ 无论批准还是驳回，更新前端状态
      setSchedules((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                status: approve ? "cancelled" : "rejected",
                note: !approve ? reviewReason.trim() : s.note, // 驳回时更新note
              }
            : s
        )
      );

      setReviewModalVisible(false);
      setReviewReason("");
    } catch (err) {
      console.error(err);
      message.error("审核操作失败");
    }
  };

  /** 表格列 */
  const orderMap = { morning: 1, afternoon: 2, evening: 3 };
  const columns = [
    {
      title: "日期",
      dataIndex: "date",
      key: "date",
      sorter: (a, b) => new Date(a.date) - new Date(b.date),
      defaultSortOrder: "ascend",
    },
    {
      title: "时段",
      dataIndex: "shiftType",
      key: "shiftType",
      render: (val) =>
        val === "morning"
          ? "上午"
          : val === "afternoon"
          ? "下午"
          : val === "evening"
          ? "晚上"
          : val || "-",
      sorter: (a, b) =>
        (orderMap[a.shiftType] || 99) - (orderMap[b.shiftType] || 99),
    },
    {
      title: "出诊时间",
      key: "timeRange",
      sorter: (a, b) =>
        new Date(`1970-01-01T${a.startTime}`) -
        new Date(`1970-01-01T${b.startTime}`),
      render: (_, record) =>
        record.startTime && record.endTime
          ? `${record.startTime} ~ ${record.endTime}`
          : "-",
    },
    { title: "最大号源数", dataIndex: "maxSlots", key: "maxSlots" },
    { title: "剩余号源", dataIndex: "availableSlots", key: "availableSlots" },
    { title: "科室", dataIndex: "department", key: "department" },
    { title: "备注", dataIndex: "note", key: "note", ellipsis: true },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      render: (val) => {
        switch (val) {
          case "active":
            return <span style={{ color: "green" }}>正常</span>;
          case "pending_leave":
            return <span style={{ color: "orange" }}>待审核</span>;
          case "cancelled":
            return <span style={{ color: "red" }}>已取消</span>;
          case "rejected":
            return <span style={{ color: "gray" }}>已驳回</span>;
          case "ended":
            return <span style={{ color: "black" }}>已过期</span>;
          default:
            return val || "-";
        }
      },
    },

    {
      title: "操作",
      key: "action",
      render: (_, record) => {
        if (isAdmin) {
          return (
            <div className="table-action">
              <Button size="small" onClick={() => openForm(record)}>
                编辑
              </Button>
              {record.status === "pending_leave" && (
                <Button
                  type="primary"
                  size="small"
                  onClick={() => handleReview(record)}
                  style={{ marginLeft: 6 }}
                >
                  审核
                </Button>
              )}
            </div>
          );
        }

        return (
          <div className="table-action">
            <Button
              size="small"
              onClick={() => openForm(record)}
              disabled={
                record.status === "pending_leave" ||
                record.status === "cancelled" ||
                record.status === "ended"
              }
            >
              编辑
            </Button>
            <Button
              size="small"
              danger
              onClick={() => handleLeave(record)}
              disabled={
                record.status === "pending_leave" ||
                record.status === "cancelled" ||
                record.status === "ended"
              }
              style={{ marginLeft: 6 }}
            >
              请假
            </Button>
          </div>
        );
      },
    },
  ];

  /** 根据时段限制TimePicker */
  const disabledHours = () => {
    const range = shiftTimeRange[currentSchedule.shiftType];
    if (!range) return [];
    const disabled = [];
    for (let i = 0; i < 24; i++) {
      if (i < range.start || i > range.end) disabled.push(i);
    }
    return disabled;
  };

  return (
    <div className="schedule-container">
      <Card
        title={
          <>
            医生排班管理
            {user?.name && (
              <span style={{ marginLeft: 12, fontSize: 14, color: "#888" }}>
                （当前医生：{user.name} &nbsp; 所属科室：{user.department}）
              </span>
            )}
          </>
        }
        className="schedule-card"
      >
        <div className="schedule-header">
          <DatePicker
            picker="week"
            value={selectedWeek}
            onChange={(v) => setSelectedWeek(v || dayjs())}
          />
          {isAdmin && (
            <>
              <Select
                placeholder="选择科室"
                value={currentSchedule.department}
                onChange={(v) => {
                  setCurrentSchedule({
                    ...currentSchedule,
                    department: v,
                    doctorId: "",
                  });
                  fetchDoctorList(user.hospital, v);
                }}
                style={{ width: 160, marginLeft: 10 }}
              >
                {hospitalList
                  .filter((h) => h.hospitalName === user.hospital)
                  .flatMap((h) => h.department)
                  .map((dep) => (
                    <Option key={dep} value={dep}>
                      {dep}
                    </Option>
                  ))}
              </Select>

              <Select
                placeholder="选择医生"
                value={currentSchedule.doctorId}
                onChange={(v) => {
                  setCurrentSchedule({ ...currentSchedule, doctorId: v });
                  fetchSchedules(v);
                }}
                style={{ width: 160, marginLeft: 10 }}
                disabled={!currentSchedule.department}
              >
                {doctorList.map((doc) => (
                  <Option key={doc.id} value={doc.id}>
                    {doc.name}（{doc.department}）
                  </Option>
                ))}
              </Select>
            </>
          )}

          <Button
            type="primary"
            onClick={() => openForm()}
            style={{ marginLeft: 10 }}
          >
            新增排班
          </Button>
        </div>

        {loading ? (
          <Spin tip="加载中..." />
        ) : (
          <Table
            columns={columns}
            dataSource={schedules.map((s) => ({ ...s, key: s.id }))}
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        )}
      </Card>

      {/* 弹窗 */}
      <Modal
        open={formVisible}
        title="编辑排班"
        onCancel={() => setFormVisible(false)}
        onOk={handleSave}
        okText="保存"
      >
        <div className="schedule-form">
          {isAdmin ? (
            <>
              <label>医院：</label>
              <Select
                value={currentSchedule.hospital}
                disabled
                style={{ width: "100%", marginBottom: 10 }}
              >
                <Option value={user.hospital}>{user.hospital}</Option>
              </Select>

              <label>科室：</label>
              <Select
                placeholder="选择科室"
                value={currentSchedule.department}
                onChange={(v) => {
                  setCurrentSchedule({
                    ...currentSchedule,
                    department: v,
                    doctorId: "",
                  });
                  fetchDoctorList(currentSchedule.hospital, v);
                }}
                style={{ width: "100%", marginBottom: 10 }}
              >
                {departmentList.map((dep) => (
                  <Option key={dep} value={dep}>
                    {dep}
                  </Option>
                ))}
              </Select>

              <label>医生：</label>
              <Select
                placeholder="选择医生"
                value={currentSchedule.doctorId}
                onChange={(v) =>
                  setCurrentSchedule({ ...currentSchedule, doctorId: v })
                }
                style={{ width: "100%", marginBottom: 10 }}
                disabled={!currentSchedule.department}
              >
                {doctorList.map((doc) => (
                  <Option key={doc.id} value={doc.id}>
                    {doc.name}（{doc.department}）
                  </Option>
                ))}
              </Select>
            </>
          ) : (
            <>
              <label>医院：{currentSchedule.hospital}</label>
              <label>科室：{currentSchedule.department}</label>
              <label>姓名：{currentSchedule.name}</label>
            </>
          )}

          <label>日期：</label>
          <DatePicker
            value={currentSchedule.date ? dayjs(currentSchedule.date) : null}
            onChange={(v) =>
              setCurrentSchedule({
                ...currentSchedule,
                date: v ? v.format("YYYY-MM-DD") : null,
              })
            }
            disabledDate={(current) =>
              current && current < dayjs().startOf("day")
            }
            style={{ width: "100%", marginBottom: 10 }}
          />

          <label>时段：</label>
          <Select
            value={currentSchedule.shiftType}
            onChange={(v) =>
              setCurrentSchedule({ ...currentSchedule, shiftType: v })
            }
            style={{ width: "100%", marginBottom: 10 }}
          >
            <Option value="morning">上午</Option>
            <Option value="afternoon">下午</Option>
            <Option value="evening">晚上</Option>
          </Select>

          <label>开始时间：</label>
          <TimePicker
            format="HH:mm"
            value={
              currentSchedule.startTime
                ? dayjs(currentSchedule.startTime, "HH:mm")
                : null
            }
            onChange={(v) =>
              setCurrentSchedule({
                ...currentSchedule,
                startTime: v ? v.format("HH:mm") : null,
              })
            }
            style={{ width: "100%", marginBottom: 10 }}
            disabledHours={disabledHours}
          />

          <label>结束时间：</label>
          <TimePicker
            format="HH:mm"
            value={
              currentSchedule.endTime
                ? dayjs(currentSchedule.endTime, "HH:mm")
                : null
            }
            onChange={(v) =>
              setCurrentSchedule({
                ...currentSchedule,
                endTime: v ? v.format("HH:mm") : null,
              })
            }
            style={{ width: "100%", marginBottom: 10 }}
            disabledHours={disabledHours}
          />

          <label>最大号源数：</label>
          <InputNumber
            min={1}
            value={currentSchedule.maxSlots}
            onChange={(v) =>
              setCurrentSchedule({ ...currentSchedule, maxSlots: v })
            }
            style={{ width: "100%", marginBottom: 10 }}
          />

          <label>备注：</label>
          <Input.TextArea
            rows={3}
            placeholder="请输入备注（可选）"
            value={currentSchedule.note}
            onChange={(e) =>
              setCurrentSchedule({ ...currentSchedule, note: e.target.value })
            }
          />
        </div>
      </Modal>
      {/* 医生请假申请弹窗 */}
      <Modal
        open={leaveModalVisible}
        title="请假申请"
        onCancel={() => setLeaveModalVisible(false)}
        onOk={async () => {
          if (!leaveReason.trim()) {
            message.warning("请填写请假原因后再提交");
            return;
          }

          try {
            const res = await fetch(
              "http://localhost:8080/api/schedule/leave-request",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  scheduleId: selectedRecord.id,
                  doctorId: user.id,
                  note: leaveReason,
                }),
              }
            );

            if (!res.ok) throw new Error();
            message.success("请假申请已提交，等待管理员审核");
            setLeaveModalVisible(false);
            fetchSchedules(isAdmin ? currentSchedule.doctorId : user.id);
          } catch (err) {
            console.error(err);
            message.error("请假申请提交失败");
          }
        }}
        okText="提交申请"
        cancelText="取消"
      >
        {selectedRecord && (
          <>
            <p style={{ marginBottom: 8 }}>
              <strong>{selectedRecord.date}</strong>{" "}
              {selectedRecord.shiftType === "morning"
                ? "上午"
                : selectedRecord.shiftType === "afternoon"
                ? "下午"
                : "晚上"}{" "}
              的排班将提交请假申请，管理员审核后生效。
            </p>
            <label>请假原因：</label>
            <Input.TextArea
              rows={3}
              placeholder="请输入请假原因（必填）"
              value={leaveReason}
              onChange={(e) => setLeaveReason(e.target.value)}
            />
          </>
        )}
      </Modal>
      {/* 管理员审核弹窗 */}
      <Modal
        open={reviewModalVisible}
        title="请假审核"
        onCancel={() => setReviewModalVisible(false)}
        footer={null}
      >
        {selectedRecord && (
          <>
            <p>
              医生：<strong>{selectedRecord.doctorName || "未知"}</strong>
            </p>
            <p>
              日期：<strong>{selectedRecord.date}</strong>（
              {selectedRecord.shiftType === "morning"
                ? "上午"
                : selectedRecord.shiftType === "afternoon"
                ? "下午"
                : "晚上"}
              ）
            </p>
            <p>
              请假原因：
              <br />
              <span style={{ color: "#555" }}>
                {selectedRecord.note || "无"}
              </span>
            </p>

            {/* 驳回原因输入框 */}
            <label>驳回原因：</label>
            <Input.TextArea
              rows={2}
              placeholder="仅在驳回时填写原因"
              value={reviewReason}
              onChange={(e) => setReviewReason(e.target.value)}
              style={{ marginBottom: 10 }}
            />

            <div style={{ textAlign: "center", marginTop: 16 }}>
              <Button
                type="primary"
                onClick={() => submitReview(selectedRecord.id, true)}
                style={{ marginRight: 10 }}
              >
                批准
              </Button>
              <Button
                danger
                onClick={() => submitReview(selectedRecord.id, false)}
              >
                拒绝
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
};

export default SchedulePage;
