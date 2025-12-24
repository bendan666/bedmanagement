import React, { useEffect, useState } from "react";
import {
  Card,
  Select,
  Row,
  Col,
  Spin,
  message,
  Button,
  Modal,
  Divider,
} from "antd";
import { getHospitalListAPI } from "../api/hospital";
import { getEmployeeListAPI } from "../api/staff";

import {
  getDoctorScheduleAPI,
  bookScheduleAPI,
  getUserAppointmentsAPI,
  cancelAppointmentAPI, // ✅ 新增取消接口
} from "../api/schedule";
import { getPaymentCardAPI } from "../api/payment";

import useUserStore from "../store/useUserStore";
import "./AppointmentPage.css";

const { Option } = Select;

const AppointmentPage = () => {
  const [hospitalData, setHospitalData] = useState([]);
  const [uniqueHospitals, setUniqueHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(false);
  const { user } = useUserStore();
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [doctorSchedules, setDoctorSchedules] = useState([]);
  const [loadingSchedules, setLoadingSchedules] = useState(false);

  // 预约弹窗
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [currentSlot, setCurrentSlot] = useState(null);
  const [currentFee, setCurrentFee] = useState(0);

  const [showMyAppointments, setShowMyAppointments] = useState(false);
  const [myAppointments, setMyAppointments] = useState([]);

  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [appointmentToCancel, setAppointmentToCancel] = useState(null);

  const [billingInfo, setBillingInfo] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [paymentCard, setPaymentCard] = useState(null);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [medicalRecord, setMedicalRecord] = useState(null);

  const [ispay, setisPay] = useState(true);
  const thStyle = {
    borderBottom: "1px solid #ddd",
    padding: "8px",
    background: "#fafafa",
    fontWeight: "bold",
    textAlign: "left",
  };

  const tdStyle = {
    borderBottom: "1px solid #eee",
    padding: "8px",
  };

  /** 获取医院列表 */
  useEffect(() => {
    const fetchHospitals = async () => {
      setLoading(true);
      try {
        const data = await getHospitalListAPI();
        if (Array.isArray(data)) {
          setHospitalData(data);
          const uniqueList = Array.from(
            new Map(data.map((item) => [item.hospitalName, item])).values()
          );
          setUniqueHospitals(uniqueList);
        } else {
          message.error("医院数据格式不正确");
        }
      } catch (err) {
        message.error("获取医院列表失败：" + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHospitals();
  }, []);

  /** 获取员工列表 */
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const employees = await getEmployeeListAPI();
        setAllEmployees(employees);
      } catch (err) {
        console.error("获取员工列表失败：", err);
      }
    };
    fetchEmployees();
  }, []);

  /** 选择医院后显示科室 */
  const handleHospitalChange = (hospitalName) => {
    setSelectedHospital(hospitalName);
    setSelectedDept(null);
    setSelectedDoctor(null);
    setDoctorSchedules([]);

    const filteredDepts = hospitalData
      .filter((item) => item.hospitalName === hospitalName)
      .filter(
        (item) => item.department !== "信息科" && item.department !== "药剂科"
      )
      .map((item) => ({
        id: item.id,
        name: item.department,
        staffCount: item.staffCount,
      }));
    setDepartments(filteredDepts);
  };

  /** 点击科室显示医生 */
  const handleDepartmentClick = async (deptName) => {
    if (!selectedHospital) return;
    setSelectedDept(deptName);
    setSelectedDoctor(null);
    setDoctorSchedules([]);
    setLoadingDoctors(true);

    try {
      const employees = await getEmployeeListAPI();
      const filtered = employees.filter(
        (emp) =>
          emp.hospital === selectedHospital &&
          emp.department === deptName &&
          (emp.position.includes("医师") ||
            emp.position.includes("医生") ||
            emp.position.includes("主治") ||
            emp.position.includes("教授") ||
            emp.position.includes("主任") ||
            emp.position.includes("院长"))
      );
      setDoctors(filtered);
    } catch (err) {
      message.error("获取医生信息失败：" + err.message);
    } finally {
      setLoadingDoctors(false);
    }
  };

  /** 查看医生排班 */
  const handleDoctorSelect = async (doctor) => {
    setSelectedDoctor(doctor);
    setDoctorSchedules([]);
    setLoadingSchedules(true);

    try {
      const now = new Date();
      const day = now.getDay() === 0 ? 7 : now.getDay();
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - day + 1);
      weekStart.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(weekStart);
      endOfWeek.setDate(weekStart.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      const formatLocalDate = (date) => {
        const pad = (n) => String(n).padStart(2, "0");
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
          date.getDate()
        )}`;
      };

      const startDate = formatLocalDate(weekStart);
      const schedules = await getDoctorScheduleAPI(doctor.id, startDate);

      const grouped = (Array.isArray(schedules) ? schedules : [])
        .filter((s) => s.status === "active")
        .filter((s) => {
          const d = new Date(s.date);
          return d >= weekStart && d <= endOfWeek;
        })
        .reduce((acc, s) => {
          const dateKey = (s.date || "").slice(0, 10);
          if (!acc[dateKey]) acc[dateKey] = [];
          acc[dateKey].push(s);
          return acc;
        }, {});

      const sorted = Object.entries(grouped)
        .map(([date, slots]) => ({
          date,
          slots: slots.sort((a, b) => a.startTime.localeCompare(b.startTime)),
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      setDoctorSchedules(sorted);
    } catch (err) {
      message.error("获取排班失败：" + (err.message || err));
    } finally {
      setLoadingSchedules(false);
    }
  };

  function getLocalISOString() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now - offset).toISOString().slice(0, -1);
  }

  const getConsultFee = (position) => {
    if (!position) return 15;
    if (position.includes("院长")) return 45;
    if (position.includes("教授")) return 35;
    if (position.includes("主任")) return 25;
    return 15;
  };

  const handleBookScheduleClick = (slot) => {
    if (!selectedDoctor) return;
    const fee = getConsultFee(selectedDoctor.position);
    setCurrentSlot(slot);
    setCurrentFee(fee);
    setBookingModalVisible(true);
  };

  const getConsultationRoom = (department) => {
    if (!department) return "门诊楼一层 综合诊室A01";
    const roomMap = {
      内科: "门诊楼二层 内科诊室A201",
      外科: "门诊楼二层 外科诊室B205",
      骨科: "门诊楼三层 骨科诊室C310",
      儿科: "门诊楼一层 儿科诊室A105",
      妇产科: "门诊楼三层 妇产科诊室C302",
      心内科: "门诊楼二层 心内诊室B208",
      皮肤科: "门诊楼二层 皮肤科诊室B210",
      眼科: "门诊楼三层 眼科诊室C315",
      眼鼻喉科: "门诊楼三层 耳鼻喉诊室C318",
      急诊科: "急诊楼一层 急诊诊室E101",
      康复科: "康复中心一层 康复诊室R101",
      麻醉科: "手术楼二层 麻醉诊室O205",
      检验科: "实验楼一层 检验科室L102",
      感染科: "感染楼二层 感染诊室I202",
      重症医学科: "住院部三层 ICU病区IC301",
      放射科: "影像中心一层 放射室X101",
      影像科: "影像中心二层 影像诊室X202",
      病理科: "实验楼二层 病理诊室L210",
    };
    return roomMap[department] || "门诊楼一层 综合诊室A01";
  };

  const handleConfirmBooking = async () => {
    if (!currentSlot) return;
    try {
      const patientId = user?.id || "test-patient-id";
      const patientName = user?.name || "测试用户";
      const patientPhone = user?.phone || "13800000000";
      const patientGender = user?.gender || "男";
      const patientAge = user?.age;
      let priority = 0;
      try {
        const paymentCard = await getPaymentCardAPI(patientId);
        switch (paymentCard?.userLevel) {
          case "VIP":
            priority = 1;
            break;
          case "SVIP":
            priority = 2;
            break;
          default:
            priority = 0;
        }
      } catch (err) {
        priority = 0;
        console.log("err", err);
      }
      const consultFee = getConsultFee(selectedDoctor.position);
      const appointmentData = {
        patientId,
        patientName,
        patientGender,
        patientPhone,
        patientAge,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        hospital: selectedHospital || "默认医院",
        department: currentSlot.department || "默认科室",
        scheduleId: currentSlot.id,
        appointmentTime: `${currentSlot.date} ${currentSlot.startTime} - ${currentSlot.endTime}`,
        priority,
        consultFee,
        paymentStatus: "unpaid",
        status: "scheduled",
        consultationRoom: getConsultationRoom(currentSlot.department),
        transferToDoctorId: null,
        transferToDoctorName: null,
        transferConsultationRoom: null,
        cancelReason: null,
        note: null,
        createdAt: getLocalISOString(),
        updatedAt: getLocalISOString(),
      };

      await bookScheduleAPI(appointmentData);
      message.success(`✅ 已预约 ${selectedDoctor.name} ${currentSlot.date}`);

      setDoctorSchedules((prev) =>
        prev.map((d) => ({
          ...d,
          slots: d.slots.map((s) =>
            s.id === currentSlot.id
              ? { ...s, availableSlots: s.availableSlots - 1 }
              : s
          ),
        }))
      );
      setBookingModalVisible(false);
    } catch (err) {
      message.error("预约失败：" + err.message);
    }
  };

  // 点击去支付按钮
  const handlePayClick = async (appointment) => {
    setSelectedAppointment(appointment);
    try {
      // 1️⃣ 检查是否有支付卡
      const cardRes = await getPaymentCardAPI(user.id);
      if (!cardRes || !cardRes.id) {
        return Modal.warning({
          title: "未创建支付卡",
          content: "请先在【个人中心】-【支付卡管理】中创建支付卡。",
        });
      }
      setPaymentCard(cardRes);

      // 2️⃣ 获取账单信息
      const res = await fetch(
        `http://localhost:8080/api/billing/${appointment.billingId}`
      );
      if (!res.ok) throw new Error("账单获取失败");
      const data = await res.json();
      console.log("data", data);

      // 3️⃣ 计算实际应付金额（折扣逻辑）
      let amount =
        Number(data.consultFee || 0) +
        Number(data.medicineFee || 0) +
        Number(data.hospitalFee || 0) +
        Number(data.miscFee || 0);

      // 医保扣除 8%
      if (cardRes.hasInsurance) {
        amount = amount * 0.92;
      }
      // 职工扣除 2%
      if (cardRes.isEmployee) {
        amount = amount * 0.98;
      }
      // VIP/SVIP扣除
      if (cardRes.userLevel === "VIP") {
        amount = amount * 0.95;
      } else if (cardRes.userLevel === "SVIP") {
        amount = amount * 0.9;
      }
      console.log("amount", amount);
      data.actualAmount = Number(amount.toFixed(2)); // 保留两位小数
      console.log("data", data);
      setBillingInfo(data);
      setShowPaymentModal(true);
    } catch (e) {
      message.error("获取账单失败：" + e.message);
    }
  };

  // 确认支付
  const handleConfirmPay = async () => {
    if (!billingInfo || !paymentCard) return;

    console.log("支付信息", billingInfo);
    try {
      setLoading(true);

      // 调用支付接口，传实际支付金额和支付卡ID
      const res = await fetch(
        `http://localhost:8080/api/billing/pay/${billingInfo.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            paymentCardId: paymentCard.id,
            actualAmount: billingInfo.actualAmount,
          }),
        }
      );
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "支付失败");
      }

      const data = await res.json();
      message.success(`支付成功，实际支付：${data.actualAmount} 元`);
      setShowPaymentModal(false);

      // 刷新我的预约列表
      const updatedAppointments = await getUserAppointmentsAPI(user.id);
      setMyAppointments(updatedAppointments);
    } catch (err) {
      console.error(err);
      message.error(err.message || "支付失败");
    } finally {
      setLoading(false);
    }
  };

  const getWeekday = (dateStr) => {
    const days = ["日", "一", "二", "三", "四", "五", "六"];
    const day = new Date(dateStr).getDay();
    return `星期${days[day]}`;
  };

  const handleCheckRecord = async (a) => {
    if (!a.billingId) {
      message.warning("该预约没有关联账单，无法查询病历！");
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:8080/api/medical-records?billingId=${a.billingId}`
      );

      if (!res.ok) {
        throw new Error("记录不存在");
      }

      const data = await res.json(); // ← fetch 要手动解析

      console.log("data", data);

      setMedicalRecord(data);
      setShowRecordModal(true);
    } catch (err) {
      console.error(err);
      message.error("未找到病历记录！");
    }
  };

  return (
    <div className="appointment-container">
      <h2 className="appointment-title">🏥 预约挂号</h2>
      <Button
        type={showMyAppointments ? "default" : "primary"}
        onClick={async () => {
          if (!showMyAppointments) {
            try {
              setLoading(true);
              const data = await getUserAppointmentsAPI(
                user?.id || "test-patient-id"
              );
              setMyAppointments(data || []);
              setShowMyAppointments(true);
            } catch (err) {
              message.error("获取我的预约失败：" + err.message);
            } finally {
              setLoading(false);
            }
          } else {
            setShowMyAppointments(false);
          }
        }}
      >
        {showMyAppointments ? "返回预约挂号" : "查看我的预约"}
      </Button>

      <Select
        className="hospital-select"
        placeholder="请选择医院"
        value={selectedHospital || undefined}
        onChange={handleHospitalChange}
        showSearch
        optionFilterProp="children"
      >
        {uniqueHospitals.map((h) => (
          <Option key={h.hospitalName} value={h.hospitalName}>
            {h.hospitalName}
          </Option>
        ))}
      </Select>

      {loading ? (
        <div className="loading-area">
          <Spin tip="加载中..." />
        </div>
      ) : showMyAppointments ? (
        <>
          <h3>📋 我的预约记录</h3>
          {myAppointments.length > 0 ? (
            <Row gutter={[24, 24]}>
              {myAppointments.map((a) => {
                const isCancellable = a.status === "scheduled"; // 只有待就诊可以取消
                return (
                  <Col xs={24} sm={12} md={12} lg={8} xl={6} key={a.id}>
                    <Card
                      className="appointment-card"
                      title={`就诊医生：${a.doctorName}`}
                      hoverable
                    >
                      <p>
                        <strong>患者姓名：</strong>
                        {a.patientName || "未知"}
                      </p>
                      <p>
                        <strong>医院：</strong>
                        {a.hospital}
                      </p>
                      <p>
                        <strong>科室：</strong>
                        {a.department}
                      </p>
                      <p>
                        <strong>就诊时间：</strong>
                        {a.appointmentTime}
                      </p>
                      <p>
                        <strong>门诊地点：</strong>
                        {a.consultationRoom}
                      </p>
                      <p>
                        <strong>诊查费：</strong>
                        {a.consultFee}元
                      </p>
                      <p
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <strong>状态：</strong>
                        <span
                          className={`status-tag ${
                            a.status === "scheduled"
                              ? "status-scheduled"
                              : a.status === "COMPLETED"
                              ? "status-completed"
                              : a.status === "HOSPITALIZED"
                              ? "staus-hospitalized"
                              : "status-cancelled"
                          }`}
                        >
                          {a.status === "scheduled"
                            ? "待就诊"
                            : a.status === "COMPLETED"
                            ? "已完成"
                            : a.status === "HOSPITALIZED"
                            ? "住院中"
                            : "已取消"}
                        </span>
                        {isCancellable && (
                          <Button
                            type="link"
                            danger
                            size="small"
                            onClick={() => {
                              setAppointmentToCancel(a.id);
                              setCancelModalVisible(true); // 显示弹窗
                            }}
                          >
                            取消预约
                          </Button>
                        )}
                      </p>
                      <p>
                        <strong>支付状态：</strong>
                        <span
                          className={`payment-tag ${
                            a.paymentStatus === "PAID"
                              ? "payment-paid"
                              : "payment-unpaid"
                          }`}
                        >
                          {a.consultFee === 0
                            ? "无费用"
                            : a.paymentStatus === "PAID"
                            ? "已支付"
                            : "未支付"}
                        </span>

                        {/* ✅ 条件显示“去支付”按钮 */}
                        {a.consultFee > 0 &&
                          (a.status === "COMPLETED" ||
                            a.status === "CANCELLED") &&
                          a.paymentStatus !== "PAID" && (
                            <Button
                              type="primary"
                              size="small"
                              style={{ marginLeft: "10px" }}
                              onClick={() => {
                                setisPay(true);
                                handlePayClick(a);
                              }}
                            >
                              去支付
                            </Button>
                          )}

                        {a.consultFee > 0 &&
                          (a.status === "COMPLETED" ||
                            a.status === "CANCELLED") &&
                          a.paymentStatus === "PAID" && (
                            <Button
                              type="primary"
                              size="small"
                              style={{
                                marginLeft: "10px",
                                backgroundColor: "#52c41a",
                              }}
                              onClick={() => {
                                setisPay(false);
                                handlePayClick(a);
                              }}
                            >
                              支付明细
                            </Button>
                          )}
                      </p>
                      <p>
                        <Button
                          type="default"
                          size="small"
                          style={{ marginTop: 8 }}
                          onClick={() => handleCheckRecord(a)}
                        >
                          查看病历
                        </Button>
                      </p>
                      <Modal
                        title="病历详情"
                        open={showRecordModal}
                        onCancel={() => setShowRecordModal(false)}
                        footer={null}
                        width={600}
                      >
                        {medicalRecord ? (
                          <div style={{ lineHeight: "1.8" }}>
                            <p>
                              <strong>患者姓名：</strong>
                              {medicalRecord.name}
                            </p>
                            <p>
                              <strong>性别：</strong>
                              {medicalRecord.gender}
                            </p>
                            <p>
                              <strong>年龄：</strong>
                              {medicalRecord.age}
                            </p>
                            <p>
                              <strong>联系电话：</strong>
                              {medicalRecord.phone}
                            </p>
                            <p>
                              <strong>身份证号：</strong>
                              {medicalRecord.identityNumber}
                            </p>
                            <p>
                              <strong>当前病情：</strong>
                              {medicalRecord.currentCondition}
                            </p>
                            <p>
                              <strong>过敏史：</strong>
                              {medicalRecord.allergyHistory || "无"}
                            </p>

                            <p>
                              <strong>入院时间：</strong>
                              {medicalRecord.admissionTime}
                            </p>
                            <p>
                              <strong>出院时间：</strong>
                              {medicalRecord.dischargeTime || "未出院"}
                            </p>

                            <p>
                              <strong>所在楼栋：</strong>
                              {medicalRecord.building}
                            </p>
                            <p>
                              <strong>楼层：</strong>
                              {medicalRecord.floor}
                            </p>
                            <p>
                              <strong>房间号：</strong>
                              {medicalRecord.roomNumber}
                            </p>
                            <p>
                              <strong>床位号：</strong>
                              {medicalRecord.bedNumber}
                            </p>
                            <p>
                              <strong>床位类型：</strong>
                              {medicalRecord.bedType}
                            </p>
                            <p>
                              <strong>床位隔断：</strong>
                              {medicalRecord.bedPartition}
                            </p>

                            <p>
                              <strong>医嘱：</strong>
                              {medicalRecord.advice || "暂无医嘱"}
                            </p>

                            <h4 style={{ marginTop: "20px" }}>💊 用药清单</h4>
                            {medicalRecord.medications ? (
                              <table
                                style={{
                                  width: "100%",
                                  borderCollapse: "collapse",
                                }}
                              >
                                <thead>
                                  <tr>
                                    <th style={thStyle}>药品名称</th>
                                    <th style={thStyle}>单价</th>
                                    <th style={thStyle}>数量</th>
                                    <th style={thStyle}>小计</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {JSON.parse(medicalRecord.medications).map(
                                    (m, idx) => (
                                      <tr key={idx}>
                                        <td style={tdStyle}>{m.name}</td>
                                        <td style={tdStyle}>{m.price} 元</td>
                                        <td style={tdStyle}>{m.quantity}</td>
                                        <td style={tdStyle}>{m.subtotal} 元</td>
                                      </tr>
                                    )
                                  )}
                                </tbody>
                              </table>
                            ) : (
                              <p>暂无用药记录</p>
                            )}
                          </div>
                        ) : (
                          <p>加载中...</p>
                        )}
                      </Modal>

                      {/* 支付弹窗 */}
                      <Modal
                        title="账单详情"
                        open={showPaymentModal}
                        onCancel={() => setShowPaymentModal(false)}
                        footer={[
                          ispay && (
                            <Button
                              key="cancel"
                              onClick={() => setShowPaymentModal(false)}
                            >
                              取消
                            </Button>
                          ),
                          ispay && (
                            <Button
                              key="confirm"
                              type="primary"
                              onClick={handleConfirmPay}
                            >
                              确认支付
                            </Button>
                          ),
                          !ispay && (
                            <Button
                              key="close"
                              type="primary"
                              onClick={() => setShowPaymentModal(false)}
                            >
                              关闭
                            </Button>
                          ),
                        ]}
                      >
                        {billingInfo ? (
                          <div>
                            <p>
                              <strong>诊查费：</strong>
                              {billingInfo.consultFee} 元
                            </p>
                            <p>
                              <strong>药品费：</strong>
                              {billingInfo.medicineFee} 元
                            </p>
                            <p>
                              <strong>住院费：</strong>
                              {billingInfo.hospitalFee} 元
                            </p>
                            <p>
                              <strong>杂项费：</strong>
                              {billingInfo.miscFee} 元
                            </p>
                            <Divider />

                            {/* ✅ 优惠计算区域 */}
                            {paymentCard ? (
                              (() => {
                                const { hasInsurance, isEmployee, userLevel } =
                                  paymentCard;
                                const originalTotal = Number(
                                  billingInfo.totalAmount || 0
                                );

                                // 构建折扣数组
                                const discounts = [];

                                if (hasInsurance)
                                  discounts.push({
                                    name: "医保优惠",
                                    rate: 0.08,
                                  });
                                if (isEmployee)
                                  discounts.push({
                                    name: "职工优惠",
                                    rate: 0.02,
                                  });
                                if (userLevel === "VIP用户")
                                  discounts.push({
                                    name: "VIP会员优惠",
                                    rate: 0.05,
                                  });
                                if (userLevel === "SVIP用户")
                                  discounts.push({
                                    name: "SVIP会员优惠",
                                    rate: 0.1,
                                  });

                                // 计算总折扣比例
                                const totalDiscountRate = discounts.reduce(
                                  (sum, d) => sum + d.rate,
                                  0
                                );
                                // 计算折扣金额和最终总额
                                const discountAmount = (
                                  originalTotal * totalDiscountRate
                                ).toFixed(2);

                                const finalAmount = (
                                  originalTotal - discountAmount
                                ).toFixed(2);
                                return (
                                  <div>
                                    <p>
                                      <strong>优惠详情：</strong>
                                    </p>
                                    {discounts.length > 0 ? (
                                      discounts.map((d, index) => (
                                        <p
                                          key={index}
                                          style={{ marginLeft: 16 }}
                                        >
                                          {d.name}：{(d.rate * 100).toFixed(0)}%
                                        </p>
                                      ))
                                    ) : (
                                      <p
                                        style={{
                                          marginLeft: 16,
                                          color: "#999",
                                        }}
                                      >
                                        无可用优惠
                                      </p>
                                    )}
                                    <Divider />
                                    <p>
                                      <strong>优惠金额：</strong>-{" "}
                                      {discountAmount} 元
                                    </p>
                                    <p
                                      style={{
                                        color: "#52c41a",
                                        fontWeight: "bold",
                                      }}
                                    >
                                      <strong>实付总额：</strong> {finalAmount}{" "}
                                      元
                                    </p>
                                  </div>
                                );
                              })()
                            ) : (
                              <p style={{ color: "#999" }}>
                                未检测到支付卡信息，无法计算优惠。
                              </p>
                            )}
                          </div>
                        ) : (
                          <p>加载账单中...</p>
                        )}
                      </Modal>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          ) : (
            <div className="empty-hint">暂无预约记录</div>
          )}
        </>
      ) : (
        <>
          {/* 原预约挂号列表部分保持不变 */}
          <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
            {departments.map((dept) => {
              const deptHead = allEmployees.find(
                (emp) =>
                  emp.hospital === selectedHospital &&
                  emp.department === dept.name &&
                  emp.role === "科室主任"
              );

              const professors = allEmployees.filter(
                (emp) =>
                  emp.hospital === selectedHospital &&
                  emp.department === dept.name &&
                  (emp.role === "教授" ||
                    emp.role === "副教授" ||
                    emp.role === "院长" ||
                    emp.role === "副院长")
              );

              return (
                <Col xs={24} sm={12} md={8} lg={6} key={dept.id}>
                  <Card
                    hoverable
                    className={`department-card ${
                      selectedDept === dept.name ? "active" : ""
                    }`}
                    title={dept.name}
                    onClick={() => handleDepartmentClick(dept.name)}
                  >
                    <p>
                      <strong>科室主任：</strong>
                      {deptHead ? deptHead.name : "暂无"}
                    </p>
                    <p>
                      <strong>教授：</strong>
                      {professors.length > 0
                        ? professors.map((p) => p.name).join("、")
                        : "暂无"}
                    </p>
                    <p>在职医生人数：{dept.staffCount}</p>
                  </Card>
                </Col>
              );
            })}
          </Row>

          {/* 医生列表 & 排班部分保持不变 */}
          {selectedDept && !selectedDoctor && (
            <div className="doctor-section">
              <h3>
                👨‍⚕️ {selectedHospital} - {selectedDept} 医生列表
              </h3>
              {loadingDoctors ? (
                <Spin tip="加载医生中..." />
              ) : (
                <Row gutter={[16, 16]}>
                  {doctors.map((doc) => (
                    <Col xs={24} sm={12} md={8} lg={6} key={doc.id}>
                      <Card
                        hoverable
                        className="doctor-card"
                        title={`${doc.name}（${doc.position || "医生"}）`}
                      >
                        <div className="doctor-skill">
                          介绍：{doc.skill || "暂无"}
                        </div>
                        <Button
                          type="primary"
                          block
                          onClick={() => handleDoctorSelect(doc)}
                        >
                          查看排班
                        </Button>
                      </Card>
                    </Col>
                  ))}
                </Row>
              )}
            </div>
          )}

          {selectedDoctor && (
            <div className="schedule-section">
              <h3>🗓 {selectedDoctor.name} 的可预约排班</h3>
              {loadingSchedules ? (
                <Spin tip="加载排班中..." />
              ) : doctorSchedules.length > 0 ? (
                <div className="schedule-scroll-container">
                  {doctorSchedules.map((day) => (
                    <Card
                      key={day.date}
                      className="day-schedule-card"
                      title={`${day.date}（${getWeekday(day.date)}）`}
                    >
                      <div className="day-slot-list">
                        {day.slots.map((slot) => (
                          <div key={slot.id} className="slot-row">
                            <div className="slot-info">
                              <span className="fee">
                                诊查费:{getConsultFee(selectedDoctor.position)}
                                元
                              </span>
                              <div className="down">
                                <span className="slot-time">
                                  {slot.startTime} - {slot.endTime}
                                </span>
                                <span
                                  className={`circle ${
                                    slot.availableSlots > 0 ? "green" : "gray"
                                  }`}
                                />
                                <span className="slot-text">
                                  可预约：{slot.availableSlots}
                                </span>
                              </div>
                            </div>
                            <Button
                              type="primary"
                              size="small"
                              disabled={slot.availableSlots <= 0}
                              onClick={() => handleBookScheduleClick(slot)}
                            >
                              预约
                            </Button>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="empty-hint">暂无可预约排班</div>
              )}
            </div>
          )}
        </>
      )}

      {/* 预约弹窗 */}
      <Modal
        open={bookingModalVisible}
        title="确认预约信息"
        onCancel={() => {
          setBookingModalVisible(false);
          setCurrentSlot(null);
        }}
        cancelText="取消预约"
        onOk={handleConfirmBooking}
        okText="确认预约"
      >
        {currentSlot && selectedDoctor ? (
          <div>
            <p>
              <strong>医生：</strong>
              {selectedDoctor.name}（{selectedDoctor.position || "未知职称"}）
            </p>
            <p>
              <strong>医院：</strong>
              {selectedHospital || "未知医院"}
            </p>
            <p>
              <strong>科室：</strong>
              {currentSlot.department || "默认科室"}
            </p>
            <p>
              <strong>时间段：</strong>
              {currentSlot.startTime} - {currentSlot.endTime}
            </p>
            <p>
              <strong>诊查费：</strong>
              {currentFee} 元
            </p>
          </div>
        ) : (
          <p>暂无预约信息，请重新选择时间段。</p>
        )}
      </Modal>

      {/* ❗取消预约弹窗 永远渲染，只靠 cancelModalVisible 控制显示 */}
      <Modal
        open={cancelModalVisible}
        title="确认取消预约"
        onCancel={() => {
          setCancelModalVisible(false);
          setAppointmentToCancel(null);
        }}
        okText="确认取消"
        cancelText="我再考虑一下"
        okButtonProps={{ danger: true }}
        onOk={async () => {
          if (!appointmentToCancel) return;
          try {
            await cancelAppointmentAPI(appointmentToCancel);
            message.success("✅ 预约已取消");

            setMyAppointments((prev) =>
              prev.map((a) =>
                a.id === appointmentToCancel
                  ? { ...a, status: "CANCELLED", paymentStatus: "unpaid" }
                  : a
              )
            );
          } catch (err) {
            message.error("取消预约失败：" + err.message);
          } finally {
            setCancelModalVisible(false);
            setAppointmentToCancel(null);
          }
        }}
      >
        取消后该预约将被标记为已取消，是否继续？
      </Modal>
    </div>
  );
};

export default AppointmentPage;
