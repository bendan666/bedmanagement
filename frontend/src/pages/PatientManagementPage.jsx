import React, { useState, useEffect, useMemo } from "react";
import {
  Row,
  Col,
  Card,
  Button,
  Select,
  Divider,
  Input,
  message,
  Spin,
  Form,
  DatePicker,
  Radio,
  InputNumber, // <-- 加上这个导入，之前缺失导致白屏
} from "antd";
import useUserStore from "../store/useUserStore";
import { getHospitalListAPI } from "../api/hospital";
import { getEmployeeListAPI } from "../api/staff";
import { createMedicalRecordAPI } from "../api/medicalRecord"; // 你需要在api文件夹里写这个API
import {
  getDoctorScheduleAPI,
  getAppointmentsByScheduleAPI,
} from "../api/schedule";
import "./PatientManagementPage.css";
import { getBedsAPI } from "../api/bed";

const { Option } = Select;
const { TextArea } = Input;

export default function PatientManagementPage() {
  const { user } = useUserStore();

  // ===== 基础状态 =====
  const [searchText, setSearchText] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(false);

  const [hospitalData, setHospitalData] = useState([]);
  const [uniqueHospitals, setUniqueHospitals] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);

  const [selectedHospital, setSelectedHospital] = useState(undefined);
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState(undefined);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(undefined);

  const [doctorSchedule, setDoctorSchedule] = useState([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [startDate, setStartDate] = useState("");

  const [selectedShift, setSelectedShift] = useState(undefined);
  const [patients, setPatients] = useState([]);
  const [recordForm] = Form.useForm();

  // ✅ 是否住院状态
  const [isInHospital, setIsInHospital] = useState(false);

  const [selectedMedicines, setSelectedMedicines] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  // ✅ selectedDoctorObj
  const selectedDoctorObj = useMemo(() => {
    if (!selectedDoctor) return null;
    return (
      allEmployees.find((e) => e.name === selectedDoctor) ||
      doctors.find((d) => d.name === selectedDoctor)
    );
  }, [selectedDoctor, allEmployees, doctors]);

  const [allBeds, setAllBeds] = useState([]);
  const [availableBeds, setAvailableBeds] = useState([]);
  const [bedBuildingOptions, setBedBuildingOptions] = useState([]);
  const [bedFloorOptions, setBedFloorOptions] = useState([]);
  const [bedRoomOptions, setBedRoomOptions] = useState([]);
  const [bedTagOptions, setBedTagOptions] = useState([]);

  const [selectedBuilding, setSelectedBuilding] = useState(undefined);
  const [selectedFloor, setSelectedFloor] = useState(undefined);
  const [selectedRoom, setSelectedRoom] = useState(undefined);
  const [selectedTag, setSelectedTag] = useState(undefined);
  const [selectedBed, setSelectedBed] = useState(null);

  const medicineList = useMemo(
    () => [
      { id: 1, name: "阿莫西林胶囊", price: 12.5 },
      { id: 2, name: "布洛芬缓释片", price: 15.0 },
      { id: 3, name: "感冒灵颗粒", price: 10.0 },
      { id: 4, name: "头孢克肟片", price: 18.8 },
      { id: 5, name: "维生素C片", price: 8.0 },
      { id: 6, name: "止咳糖浆", price: 22.0 },
      { id: 7, name: "氯雷他定片", price: 14.5 },
      { id: 8, name: "复方板蓝根颗粒", price: 11.2 },
      { id: 9, name: "葡萄糖注射液", price: 25.0 },
      { id: 10, name: "氧氟沙星滴眼液", price: 19.6 },
    ],
    []
  );

  useEffect(() => {
    const fetchBeds = async () => {
      try {
        const data = await getBedsAPI(); // 返回 [{id, building, floor, room, tag, status, price}]
        const beds = Array.isArray(data) ? data : [];
        setAllBeds(beds);
        const freeBeds = beds.filter((b) => b.status === "空闲中");
        setAvailableBeds(freeBeds);
        console.log("fr", freeBeds);
        // 初始化四个选择框选项
        setBedBuildingOptions([...new Set(freeBeds.map((b) => b.building))]);
        setBedFloorOptions([...new Set(freeBeds.map((b) => b.floor))]);
        setBedRoomOptions([...new Set(freeBeds.map((b) => b.roomNumber))]);
        setBedTagOptions([
          ...new Set(freeBeds.flatMap((b) => b.tag?.split(",") || [])),
        ]);
      } catch (err) {
        message.error("获取床位失败：" + (err?.message || err));
      }
    };
    fetchBeds();
  }, []);

  const filteredBeds = useMemo(() => {
    return allBeds.filter((b) => {
      const s = (b.status || "").toLowerCase();
      const isAvailable = ["空闲", "空闲中", "available"].includes(s);
      const hasBuilding = !selectedBuilding || b.building === selectedBuilding;
      const hasFloor =
        !selectedFloor || String(b.floor) === String(selectedFloor);
      const hasRoom =
        !selectedRoom || String(b.roomNumber) === String(selectedRoom);
      const hasTag =
        !selectedTag ||
        (Array.isArray(b.tag)
          ? b.tag.includes(selectedTag)
          : (b.tag || "").includes(selectedTag));
      return isAvailable && hasBuilding && hasFloor && hasRoom && hasTag;
    });
  }, [allBeds, selectedBuilding, selectedFloor, selectedRoom, selectedTag]);

  // 当选中床位时自动填充选择框（可选）
  useEffect(() => {
    if (selectedBed) {
      setSelectedBuilding(selectedBed.building);
      setSelectedFloor(selectedBed.floor);
      setSelectedRoom(selectedBed.roomNumber);
      if (selectedBed.tag) setSelectedTag(selectedBed.tag.split(",")[0]);
    }
  }, [selectedBed]);
  useEffect(() => {
    if (!Array.isArray(selectedMedicines)) return;

    const total = selectedMedicines.reduce((sum, item) => {
      const med = medicineList.find((m) => m.id === item.medicineId);
      const price = med?.price || 0;
      const qty = Number(item.quantity || 0);
      return sum + price * qty;
    }, 0);

    setTotalPrice(total);
  }, [selectedMedicines, medicineList]);

  // 添加药物
  const addMedicine = () => {
    setSelectedMedicines((prev) => [
      ...prev,
      { medicineId: null, quantity: 1 },
    ]);
  };

  // 删除药物
  const removeMedicine = (index) => {
    const updated = [...selectedMedicines];
    updated.splice(index, 1);
    setSelectedMedicines(updated);
  };

  // 修改药物
  const handleMedicineChange = (index, medicineId) => {
    const updated = [...selectedMedicines];
    updated[index] = { ...updated[index], medicineId };
    setSelectedMedicines(updated);
  };

  // 修改数量
  const handleQuantityChange = (index, quantity) => {
    const updated = [...selectedMedicines];
    updated[index] = { ...updated[index], quantity };
    setSelectedMedicines(updated);
  };

  // ====== 获取医院与员工 ======
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [hlist, elist] = await Promise.all([
          getHospitalListAPI(),
          getEmployeeListAPI(),
        ]);
        const hospitals = Array.isArray(hlist) ? hlist : [];
        const employees = Array.isArray(elist) ? elist : [];
        setHospitalData(hospitals);
        setAllEmployees(employees);

        const unique = Array.from(
          new Map(hospitals.map((it) => [it.hospitalName, it])).values()
        );
        setUniqueHospitals(unique);

        // 初始化权限逻辑
        if (user) {
          if (user.accessLevel === 1) {
            setSelectedHospital(user.hospital);
            setSelectedDept(user.department);
            setSelectedDoctor(user.name);
            setDepartments([]);
            setDoctors([]);
          } else if (user.accessLevel === 2) {
            setSelectedHospital(user.hospital);
            setSelectedDept(user.department);
            const depts = Array.from(
              new Set(
                hospitals
                  .filter((h) => h.hospitalName === user.hospital)
                  .map((h) => h.department)
                  .filter((d) => d && d !== "信息科" && d !== "药剂科")
              )
            );
            setDepartments(depts);
            const filteredDocs = employees.filter(
              (emp) =>
                emp.hospital === user.hospital &&
                emp.department === user.department &&
                (emp.position?.includes("医") ||
                  emp.position?.includes("主任") ||
                  emp.position?.includes("教授"))
            );
            setDoctors(filteredDocs);
            const sdoc = filteredDocs.find((emp) => emp.name === user.name);
            //从emp元素中进行遍历，找到对应sdoc元素
            if (sdoc) {
              setSelectedDoctor(sdoc.name);
            }
          } else if (user.accessLevel === 3) {
            setSelectedHospital(user.hospital || undefined);
            setSelectedDept(user.department || undefined);
            setSelectedDoctor(user.name || undefined);
            setDoctors([
              { id: user.id, name: user.name, position: user.position },
            ]);
          }
        }
      } catch (err) {
        message.error("加载基础数据失败：" + (err?.message || err));
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [user]);

  // 当选中的医生改变时，清空左侧时间段筛选
  useEffect(() => {
    setSelectedShift(undefined);
  }, [selectedDoctor]);

  // ====== 医生排班 ======
  useEffect(() => {
    const fetchSchedule = async () => {
      if (!selectedDoctorObj?.id) {
        setDoctorSchedule([]);
        setStartDate("");
        return;
      }
      // 本周周一（本地时间）
      const now = new Date();
      const day = now.getDay() || 7; // Sunday=0
      now.setDate(now.getDate() - day + 1);
      const monday = `${now.getFullYear()}-${String(
        now.getMonth() + 1
      ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      setStartDate(monday);

      setScheduleLoading(true);
      try {
        const data = await getDoctorScheduleAPI(selectedDoctorObj.id, monday);
        const normalized = (Array.isArray(data) ? data : []).map((item) => {
          const dateObj = new Date(item.date || item.scheduleDate);
          const dateStr = isNaN(dateObj.getTime())
            ? ""
            : `${dateObj.getFullYear()}-${String(
                dateObj.getMonth() + 1
              ).padStart(2, "0")}-${String(dateObj.getDate()).padStart(
                2,
                "0"
              )}`;
          const start = item.startTime?.slice(0, 5) || "";
          const end = item.endTime?.slice(0, 5) || "";
          return {
            id: item.id,
            date: dateStr,
            shift: start && end ? `${start} - ${end}` : "未定义",
            startTime: item.startTime,
            endTime: item.endTime,
          };
        });
        setDoctorSchedule(normalized);
      } catch (err) {
        message.error("获取医生排班失败：" + (err?.message || err));
        setDoctorSchedule([]);
      } finally {
        setScheduleLoading(false);
      }
    };
    fetchSchedule();
  }, [selectedDoctorObj]);

  // 当选医院 -> 填充科室
  useEffect(() => {
    if (!selectedHospital) {
      setDepartments([]);
      setSelectedDept(user.department);
      setDoctors([]);
      setSelectedDoctor(user.name);
      return;
    }

    const depts = Array.from(
      new Set(
        hospitalData
          .filter((h) => h.hospitalName === selectedHospital)
          .map((h) => h.department)
          .filter((d) => d && d !== "信息科" && d !== "药剂科")
      )
    );
    setDepartments(depts);

    if (selectedDept && !depts.includes(selectedDept)) {
      setSelectedDept(undefined);
      setDoctors([]);
      setSelectedDoctor(undefined);
    }
  }, [
    selectedHospital,
    hospitalData,
    selectedDept,
    user.department,
    user.name,
  ]);

  // 当选科室 -> 填充医生
  useEffect(() => {
    if (!selectedHospital || !selectedDept) {
      setDoctors([]);
      setSelectedDoctor(undefined);
      return;
    }

    const filteredDocs = allEmployees.filter(
      (emp) =>
        emp.hospital === selectedHospital &&
        emp.department === selectedDept &&
        (emp.position?.includes("医") ||
          emp.position?.includes("主任") ||
          emp.position?.includes("教授") ||
          emp.position?.includes("院长"))
    );
    setDoctors(filteredDocs);

    if (
      selectedDoctor &&
      !filteredDocs.some((d) => d.name === selectedDoctor)
    ) {
      setSelectedDoctor(undefined);
    }
  }, [selectedHospital, selectedDept, allEmployees, selectedDoctor]);

  // ====== 当选中时间段 -> 获取病人 ======
  useEffect(() => {
    const fetchAppointments = async () => {
      if (!selectedShift || !selectedDoctorObj) {
        setPatients([]);
        return;
      }
      const schedule = doctorSchedule.find((d) => d.shift === selectedShift);
      if (!schedule) {
        setPatients([]);
        return;
      }
      try {
        setLoading(true);
        const data = await getAppointmentsByScheduleAPI(schedule.id);
        const list = Array.isArray(data) ? data : data.data || [];
        setPatients(list);
      } catch (err) {
        message.error("获取预约病人失败：" + (err?.message || err));
        setPatients([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, [selectedShift, selectedDoctorObj, doctorSchedule]);

  // ====== 今日排班时段（用于下拉框） ======
  const todayShifts = useMemo(() => {
    if (!doctorSchedule.length) return [];
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const items = doctorSchedule.filter((d) => d.date === todayStr);
    return items.map((d) => d.shift).sort((a, b) => a.localeCompare(b));
  }, [doctorSchedule]);

  // ====== 病人过滤 ======
  const filteredPatients = patients.filter((p) => {
    // 新增：过滤掉 status 为 CANCELLED 的患者
    if (p.status === "CANCELLED") return false;
    if (searchText && !p.patientName?.includes(searchText)) return false;
    if (selectedShift) {
      const [selStart, selEnd] = selectedShift
        .split(" - ")
        .map((s) => s.trim());
      const [date, start, , end] = p.appointmentTime.split(" ");
      const selStartTime = new Date(`${date} ${selStart}`).getTime();
      const selEndTime = new Date(`${date} ${selEnd}`).getTime();
      const appStartTime = new Date(`${date} ${start}`).getTime();
      const appEndTime = new Date(`${date} ${end}`).getTime();
      if (!(appStartTime >= selStartTime && appEndTime <= selEndTime))
        return false;
    }
    return true;
  });

  /* console.log("f", filteredPatients); */
  // ====== 一周横向排班表 ======
  const weekDays = useMemo(
    () => ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    []
  );

  const scheduleRow = useMemo(() => {
    if (!startDate || !doctorSchedule.length)
      return Array(weekDays.length).fill(["无排班"]);

    const [year, month, day] = startDate.split("-").map(Number);

    return weekDays.map((_, index) => {
      const currentDate = new Date(year, month - 1, day + index);
      const dateStr = `${currentDate.getFullYear()}-${String(
        currentDate.getMonth() + 1
      ).padStart(2, "0")}-${String(currentDate.getDate()).padStart(2, "0")}`;

      const items = doctorSchedule.filter((d) => d.date === dateStr);
      return items.length ? items.map((d) => d.shift) : ["无排班"];
    });
  }, [startDate, doctorSchedule, weekDays]);

  // ====== 页面渲染 ======
  return (
    <Row className="patient-page-container">
      {/* 左侧病人列表 */}
      <Col className="patient-list">
        <div className="patient-list-header">
          <h2>病人列表</h2>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <Input
              placeholder="按病人姓名搜索"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
              style={{ flex: 1 }}
            />
            <Select
              placeholder="按时间段筛选"
              value={selectedShift}
              onChange={setSelectedShift}
              allowClear
              style={{ width: 200 }}
            >
              {todayShifts.map((s) => (
                <Option key={s} value={s}>
                  {s}
                </Option>
              ))}
            </Select>
          </div>
          <Divider />
        </div>
        <div className="patient-list-scroll">
          {filteredPatients.map((p) => (
            <Card
              key={p.id}
              className="patient-card"
              title={p.patientName}
              extra={
                p.status === "scheduled" && (
                  <Button
                    size="small"
                    type="primary"
                    onClick={() => setSelectedPatient(p)}
                  >
                    创建病历单
                  </Button>
                )
              }
              style={{ marginBottom: 16 }}
            >
              <p>医生：{p.doctorName}</p>
              <p>科室：{p.department}</p>
              <p>医院：{p.hospital}</p>
              <p>预约时间：{p.appointmentTime}</p>
              <p>
                状态：
                <span
                  style={{
                    color:
                      p.status === "scheduled"
                        ? "#faad14" // 黄色
                        : p.status === "COMPLETED"
                        ? "#52c41a" // 绿色
                        : p.status === "HOSPITALIZED"
                        ? "#1fb6caff"
                        : "#999", // 灰色
                    fontWeight: 500,
                  }}
                >
                  {{
                    scheduled: "待就诊",
                    COMPLETED: "已完成",
                    HOSPITALIZED: "住院中",
                    CANCELLED: "已取消",
                  }[p.status] || p.status}
                </span>
              </p>
            </Card>
          ))}
        </div>
      </Col>

      {/* 右侧区域 */}
      <Col span={16} className="right-panel">
        <div className="filters">
          <h3>筛选医生</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            <Select
              placeholder="选择医院"
              value={selectedHospital}
              onChange={setSelectedHospital}
              disabled={user?.accessLevel !== 1}
              style={{ flex: 1 }}
            >
              {uniqueHospitals.map((h) => (
                <Option key={h.hospitalName} value={h.hospitalName}>
                  {h.hospitalName}
                </Option>
              ))}
            </Select>
            <Select
              placeholder="选择科室"
              value={selectedDept}
              onChange={setSelectedDept}
              disabled={user?.accessLevel !== 1}
              style={{ flex: 1 }}
            >
              {departments.map((d) => (
                <Option key={d} value={d}>
                  {d}
                </Option>
              ))}
            </Select>
            <Select
              placeholder="选择医生"
              value={selectedDoctor}
              onChange={setSelectedDoctor}
              disabled={user?.accessLevel === 3}
              style={{ flex: 1 }}
            >
              {doctors.map((doc) => (
                <Option key={doc.id} value={doc.name}>
                  {doc.name}
                </Option>
              ))}
            </Select>
          </div>

          {/* 排班表 */}
          {selectedDoctor && (
            <Card
              title={`${selectedDoctor} 本周排班`}
              style={{ width: "100%" }}
            >
              {scheduleLoading ? (
                <Spin />
              ) : (
                <table className="schedule-table">
                  <thead>
                    <tr>
                      {weekDays.map((d) => (
                        <th key={d}>{d}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {scheduleRow.map((shifts, idx) => (
                        <td key={idx} style={{ textAlign: "center" }}>
                          {shifts.includes("无排班") ? (
                            <div style={{ color: "gray" }}>无排班</div>
                          ) : (
                            shifts.map((shiftStr, i) => {
                              const [start, end] = shiftStr
                                .split("-")
                                .map((s) => s.trim());
                              const [sh, sm] = start.split(":").map(Number);
                              const [eh, em] = end.split(":").map(Number);
                              const [year, month, day] = startDate
                                .split("-")
                                .map(Number);
                              const dayDate = new Date(
                                year,
                                month - 1,
                                day + idx
                              );

                              const startTime = new Date(dayDate);
                              startTime.setHours(sh, sm || 0, 0, 0);

                              const endTime = new Date(dayDate);
                              endTime.setHours(eh, em || 0, 0, 0);

                              const color =
                                endTime < new Date() ? "red" : "green";

                              return (
                                <div
                                  key={i}
                                  style={{
                                    color,
                                    fontWeight: 500,
                                  }}
                                >
                                  {shiftStr}
                                </div>
                              );
                            })
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              )}
            </Card>
          )}
        </div>

        {/* 病历区域 */}
        {selectedPatient ? (
          <Card
            title={`为 ${selectedPatient.patientName} 创建病历单`}
            className="patient-record-card"
          >
            <Form
              form={recordForm}
              layout="vertical"
              onFinish={async (values) => {
                try {
                  const payload = {
                    userId: selectedPatient.patientId,
                    name: selectedPatient.patientName,
                    gender: selectedPatient.gender,
                    phone: selectedPatient.patientPhone,
                    age: selectedPatient.patientAge,
                    identityNumber: values.identityNumber,
                    appointmentId: selectedPatient.id,
                    billingId: selectedPatient.billingId,
                    doctorId: selectedDoctorObj?.id,
                    currentCondition: values.currentCondition,
                    allergyHistory: values.allergyHistory,
                    advice: values.advice,
                    medications: JSON.stringify(
                      selectedMedicines.map((item) => {
                        const med = medicineList.find(
                          (m) => m.id === item.medicineId
                        );
                        return {
                          name: med?.name,
                          price: med?.price,
                          quantity: item.quantity,
                          subtotal: (med?.price || 0) * (item.quantity || 0),
                        };
                      })
                    ),
                    totalPrice: totalPrice.toFixed(2),
                    admissionTime:
                      isInHospital && values.admissionTime
                        ? values.admissionTime.toISOString()
                        : null,
                  };

                  // ✅ 如果病人住院了，补充床位相关信息
                  if (isInHospital && selectedBed) {
                    payload.bedInfo = {
                      bedId: selectedBed.id,
                      building: selectedBed.building,
                      floor: selectedBed.floor,
                      roomNumber: selectedBed.roomNumber,
                      tag: selectedBed.tag,
                      price: selectedBed.price,
                      status: selectedBed.status,
                      bedType: selectedBed.bedType,
                      bedPartition: selectedBed.bedPartition,
                      bedNumber: selectedBed.bedNumber,
                      hospitalized: isInHospital,
                    };
                  }
                  // 假设在 try {} 成功之后
                  // 1) 计算要设置的新 status
                  const newStatus = isInHospital ? "HOSPITALIZED" : "COMPLETED";

                  // 2) 基于 selectedPatient 创建一个新的对象引用（不可原地修改）
                  const updatedPatient = {
                    ...selectedPatient,
                    status: newStatus,
                  };

                  // 3) 更新 selectedPatient state（新引用）
                  setSelectedPatient(updatedPatient);

                  // 4) 同步更新 patients 列表里对应的那一项，保证左侧列表也更新
                  setPatients((prev) => {
                    return prev.map((p) =>
                      p.id === updatedPatient.id ? updatedPatient : p
                    );
                  });
                  await createMedicalRecordAPI(payload);
                  message.success("病历创建成功！");

                  // ✅ 清空表单和状态
                  recordForm.resetFields();
                  setIsInHospital(false);
                  setSelectedPatient(null);
                  //null才能关闭当前创建病历单
                  setSelectedMedicines([]);
                  setSelectedBed(null); // 清空床位选择
                } catch (err) {
                  message.error("病历创建失败：" + (err?.message || err));
                }
              }}
            >
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="姓名">
                    <Input value={selectedPatient.patientName} disabled />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="性别">
                    <Input value={selectedPatient.gender} disabled />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="年龄">
                    <Input value={selectedPatient.patientAge} disabled />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item label="联系方式">
                    <Input value={selectedPatient.patientPhone} disabled />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="identityNumber"
                label="身份证号"
                rules={[{ required: true, message: "请输入身份证号" }]}
              >
                <Input placeholder="请输入身份证号" />
              </Form.Item>

              <Divider />

              <Form.Item
                name="currentCondition"
                label="当前病情"
                rules={[{ required: true, message: "请输入当前病情" }]}
              >
                <TextArea rows={3} placeholder="请输入病情描述" />
              </Form.Item>

              <Form.Item name="allergyHistory" label="过敏史">
                <TextArea rows={2} placeholder="请输入过敏史（若无可留空）" />
              </Form.Item>

              {/* ✅ 新增：医嘱 */}
              <Form.Item name="advice" label="医嘱">
                <TextArea rows={2} placeholder="请输入医嘱（可选）" />
              </Form.Item>

              {/* ✅ 新增：药物 */}
              <Card title="药物处方" size="small" className="medicine-card">
                {selectedMedicines.map((item, index) => {
                  const med = medicineList.find(
                    (m) => m.id === item.medicineId
                  );
                  return (
                    <Row
                      gutter={16}
                      key={index}
                      align="middle"
                      style={{ marginBottom: 8 }}
                    >
                      <Col span={10}>
                        <Select
                          placeholder="选择药物"
                          value={item.medicineId}
                          onChange={(value) =>
                            handleMedicineChange(index, value)
                          }
                          style={{ width: "100%" }}
                        >
                          {medicineList.map((m) => (
                            <Select.Option key={m.id} value={m.id}>
                              {m.name}（¥{m.price}）
                            </Select.Option>
                          ))}
                        </Select>
                      </Col>
                      <Col span={6}>
                        <InputNumber
                          min={1}
                          placeholder="数量"
                          value={item.quantity}
                          onChange={(value) =>
                            handleQuantityChange(index, value)
                          }
                          style={{ width: "100%" }}
                        />
                      </Col>
                      <Col
                        span={4}
                        style={{ textAlign: "right", paddingRight: 8 }}
                      >
                        小计：¥
                        {((med?.price || 0) * (item.quantity || 0)).toFixed(2)}
                      </Col>
                      <Col
                        span={4}
                        style={{ textAlign: "left", paddingLeft: 0 }}
                      >
                        <Button
                          danger
                          type="link"
                          onClick={() => removeMedicine(index)}
                          style={{ padding: 0 }}
                        >
                          删除
                        </Button>
                      </Col>
                    </Row>
                  );
                })}

                <Button type="dashed" block onClick={addMedicine}>
                  + 添加药物
                </Button>

                <Divider />
                <div style={{ textAlign: "right", fontWeight: "bold" }}>
                  总价：¥{Number(totalPrice || 0).toFixed(2)}
                </div>
              </Card>

              <Form.Item label="是否住院">
                <Radio.Group
                  onChange={(e) => setIsInHospital(e.target.value === "yes")}
                  value={isInHospital ? "yes" : "no"}
                >
                  <Radio.Button value="yes">是</Radio.Button>
                  <Radio.Button value="no">否</Radio.Button>
                </Radio.Group>
              </Form.Item>

              {isInHospital && (
                <Card
                  title="选择床位"
                  size="small"
                  className="in-hospital-bed-card"
                >
                  {/* ✅ 筛选条件 */}
                  <Row gutter={16}>
                    <Col span={6}>
                      <Select
                        placeholder="楼栋"
                        value={selectedBuilding}
                        onChange={setSelectedBuilding}
                        allowClear
                        style={{ width: "100%" }}
                      >
                        {bedBuildingOptions.map((b) => (
                          <Option key={b} value={b}>
                            {b}
                          </Option>
                        ))}
                      </Select>
                    </Col>

                    <Col span={6}>
                      <Select
                        placeholder="楼层"
                        value={selectedFloor}
                        onChange={setSelectedFloor}
                        allowClear
                        style={{ width: "100%" }}
                      >
                        {bedFloorOptions.map((f) => (
                          <Option key={f} value={f}>
                            {f}
                          </Option>
                        ))}
                      </Select>
                    </Col>

                    <Col span={6}>
                      <Select
                        placeholder="房间号"
                        value={selectedRoom}
                        onChange={setSelectedRoom}
                        allowClear
                        style={{ width: "100%" }}
                      >
                        {bedRoomOptions.map((r) => (
                          <Option key={r} value={r}>
                            {r}
                          </Option>
                        ))}
                      </Select>
                    </Col>

                    <Col span={6}>
                      <Select
                        placeholder="标签"
                        value={selectedTag}
                        onChange={setSelectedTag}
                        allowClear
                        style={{ width: "100%" }}
                      >
                        {bedTagOptions.map((t) => (
                          <Option key={t} value={t}>
                            {t}
                          </Option>
                        ))}
                      </Select>
                    </Col>
                  </Row>

                  <Divider />

                  {/* ✅ 自动过滤空闲床位 */}
                  {(() => {
                    const filteredBeds = allBeds.filter((b) => {
                      const status = (b.status || "").toLowerCase();
                      const isAvailable = [
                        "空闲",
                        "空闲中",
                        "available",
                      ].includes(status);
                      const buildingOk =
                        !selectedBuilding || b.building === selectedBuilding;
                      const floorOk =
                        !selectedFloor ||
                        String(b.floor) === String(selectedFloor);
                      const roomOk =
                        !selectedRoom ||
                        String(b.roomNumber) === String(selectedRoom);
                      const tagOk =
                        !selectedTag ||
                        (Array.isArray(b.tag)
                          ? b.tag.includes(selectedTag)
                          : (b.tag || "").includes(selectedTag));

                      return (
                        isAvailable && buildingOk && floorOk && roomOk && tagOk
                      );
                    });

                    return (
                      <div className="bed-list-scroll">
                        {filteredBeds.length === 0 ? (
                          <p style={{ color: "gray" }}>暂无空闲床位</p>
                        ) : (
                          <Row gutter={[16, 16]}>
                            {filteredBeds.map((b) => (
                              <Col span={6} key={b.id}>
                                <Card
                                  size="small"
                                  hoverable
                                  className={`bed-card ${
                                    selectedBed?.id === b.id ? "selected" : ""
                                  }`}
                                  onClick={() => setSelectedBed(b)}
                                >
                                  <p>
                                    <strong>楼栋：</strong> {b.building}
                                  </p>
                                  <p>
                                    <strong>楼层：</strong> {b.floor}
                                  </p>
                                  <p>
                                    <strong>房间：</strong> {b.roomNumber}
                                  </p>
                                  <p>
                                    <strong>标签：</strong> {b.tag || "无"}
                                  </p>
                                  <p>
                                    <strong>价格：</strong> ¥{b.price || "--"}
                                  </p>
                                  <p>
                                    <strong>状态：</strong>{" "}
                                    <span
                                      className={`status-text ${(b.status || "")
                                        .replace("空闲中", "空闲")
                                        .toLowerCase()}`}
                                    >
                                      {b.status}
                                    </span>
                                  </p>
                                </Card>
                              </Col>
                            ))}
                          </Row>
                        )}
                      </div>
                    );
                  })()}
                </Card>
              )}

              <Form.Item>
                <Button type="primary" htmlType="submit" block>
                  提交病历
                </Button>
              </Form.Item>
            </Form>
          </Card>
        ) : (
          <div className="placeholder">
            <p>请在左侧选择病人创建病历单</p>
          </div>
        )}
      </Col>
    </Row>
  );
}
