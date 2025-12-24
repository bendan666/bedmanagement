import React, { useState, useEffect, useMemo } from "react";
import {
  Row,
  Col,
  Card,
  Input,
  Select,
  DatePicker,
  Spin,
  Button,
  Modal,
  Form,
  Switch,
} from "antd";
import dayjs from "dayjs";
import useUserStore from "../store/useUserStore";
import { getHospitalListAPI } from "../api/hospital";
import { getEmployeeListAPI } from "../api/staff";
import {
  getAllAppointmentsAPI,
  getMedicalRecordByBillingIdAPI,
  updateMedicalRecordAPI,
} from "../api/appointment";

import "./Patient.css";

const { Option } = Select;

export default function PatientPage() {
  const { user } = useUserStore();

  // 基础数据
  const [hospitalData, setHospitalData] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [uniqueHospitals, setUniqueHospitals] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const [selectedHospital, setSelectedHospital] = useState(undefined);
  const [selectedDept, setSelectedDept] = useState(undefined);
  const [selectedDoctor, setSelectedDoctor] = useState(undefined);

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  // 筛选条件
  const [searchName, setSearchName] = useState("");
  const [selectedStatus, setSelectedStatus] = useState(undefined);
  const [selectedDate, setSelectedDate] = useState(null);

  // 查看/编辑病历 Modal
  const [modalRecord, setModalRecord] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const statusOptions = [
    { value: "scheduled", label: "待就诊" },
    { value: "COMPLETED", label: "已完成" },
    { value: "HOSPITALIZED", label: "住院中" },
    { value: "CANCELLED", label: "已取消" },
  ];

  // 获取医院和员工
  useEffect(() => {
    const fetchData = async () => {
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

        if (user) {
          if (user.accessLevel === 1) {
            setSelectedHospital(undefined);
            setSelectedDept(undefined);
            setSelectedDoctor(undefined);
          } else if (user.accessLevel === 2) {
            setSelectedHospital(user.hospital || undefined);
            setSelectedDept(user.department || undefined);

            const depts = Array.from(
              new Set(
                hospitals
                  .filter((h) => h.hospitalName === user.hospital)
                  .map((h) => h.department)
                  .filter((d) => d)
              )
            );
            setDepartments(depts);

            const filteredDocs = employees.filter(
              (emp) =>
                emp.hospital === user.hospital &&
                emp.department === user.department &&
                emp.accessDescription === "医务人员"
            );
            setDoctors(filteredDocs);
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
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // 选择医院 -> 填充科室
  useEffect(() => {
    if (!selectedHospital) {
      setDepartments([]);
      setSelectedDept(undefined);
      setDoctors([]);
      setSelectedDoctor(undefined);
      return;
    }

    const depts = Array.from(
      new Set(
        hospitalData
          .filter((h) => h.hospitalName === selectedHospital)
          .map((h) => h.department)
          .filter((d) => d)
      )
    );
    setDepartments(depts);

    if (selectedDept && !depts.includes(selectedDept)) {
      setSelectedDept(undefined);
      setDoctors([]);
      setSelectedDoctor(undefined);
    }
  }, [selectedHospital, hospitalData, selectedDept]);

  // 选择科室 -> 填充医生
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
        emp.accessDescription === "医务人员"
    );
    setDoctors(filteredDocs);

    if (
      selectedDoctor &&
      !filteredDocs.some((d) => d.name === selectedDoctor)
    ) {
      setSelectedDoctor(undefined);
    }
  }, [selectedHospital, selectedDept, allEmployees, selectedDoctor]);

  // 获取预约
  useEffect(() => {
    const fetchAppointments = async () => {
      setLoading(true);
      try {
        const list = await getAllAppointmentsAPI();
        setAppointments(list);
      } catch (err) {
        console.error(err);
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  // 过滤患者
  const filteredPatients = useMemo(() => {
    return appointments.filter((p) => {
      if (p.status === "CANCELLED") return false;
      const hospitalOk = !selectedHospital || p.hospital === selectedHospital;
      const deptOk = !selectedDept || p.department === selectedDept;
      const doctorOk = !selectedDoctor || p.doctorName === selectedDoctor;
      const nameOk = !searchName || p.patientName.includes(searchName);
      const statusOk = !selectedStatus || p.status === selectedStatus;
      const dateOk =
        !selectedDate ||
        new Date(p.appointmentTime).toDateString() ===
          selectedDate.toDateString();

      return hospitalOk && deptOk && doctorOk && nameOk && statusOk && dateOk;
    });
  }, [
    appointments,
    selectedHospital,
    selectedDept,
    selectedDoctor,
    searchName,
    selectedStatus,
    selectedDate,
  ]);

  const handleSaveMedicalRecord = async (updatedRecord) => {
    try {
      const result = await updateMedicalRecordAPI(updatedRecord);
      console.log("update", result);
      setModalRecord(null);
      setIsEditMode(false);
      const list = await getAllAppointmentsAPI();
      setAppointments(list);
    } catch (err) {
      console.error("更新病历失败", err);
    }
  };

  return (
    <Row className="patient-page-container">
      <Col span={24} className="filter-panel">
        <h2>病人管理</h2>
        <Row gutter={16}>
          <Col span={6}>
            <Select
              placeholder="选择医院"
              value={selectedHospital}
              onChange={setSelectedHospital}
              disabled={user?.accessLevel !== 1}
              style={{ width: "100%" }}
              allowClear
            >
              {uniqueHospitals.map((h) => (
                <Option key={h.hospitalName} value={h.hospitalName}>
                  {h.hospitalName}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <Select
              placeholder="选择科室"
              value={selectedDept}
              onChange={setSelectedDept}
              disabled={user?.accessLevel !== 1}
              style={{ width: "100%" }}
              allowClear
            >
              {departments.map((d) => (
                <Option key={d} value={d}>
                  {d}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <Select
              placeholder="选择医生"
              value={selectedDoctor}
              onChange={setSelectedDoctor}
              disabled={user?.accessLevel === 3}
              style={{ width: "100%" }}
              allowClear
            >
              {doctors.map((d) => (
                <Option key={d.id} value={d.name}>
                  {d.name}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <Input
              placeholder="按病人姓名搜索"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
            />
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: 8 }}>
          <Col span={6}>
            <Select
              placeholder="按状态筛选"
              value={selectedStatus}
              onChange={setSelectedStatus}
              allowClear
              style={{ width: "100%" }}
            >
              {statusOptions.map((s) => (
                <Option key={s.value} value={s.value}>
                  {s.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col span={6}>
            <DatePicker
              style={{ width: "100%" }}
              value={selectedDate}
              onChange={(date) => setSelectedDate(date ? date.toDate() : null)}
            />
          </Col>
        </Row>
      </Col>

      <Col span={24} className="patient-list">
        {loading ? (
          <Spin />
        ) : filteredPatients.length === 0 ? (
          <p className="no-data">暂无病人</p>
        ) : (
          <Row gutter={[16, 16]} style={{ width: "100%", marginTop: 16 }}>
            {filteredPatients.map((p) => (
              <Col
                xl={6} // 超大屏：4列
                xs={24}
                sm={12}
                md={8}
                lg={6}
                key={p.id}
              >
                <Card
                  title={p.patientName}
                  size="small"
                  hoverable
                  className="patient-card"
                  extra={
                    (p.status === "HOSPITALIZED" || p.status === "COMPLETED") &&
                    p.billingId && (
                      <>
                        <Button
                          className="check"
                          size="small"
                          onClick={async () => {
                            const record = await getMedicalRecordByBillingIdAPI(
                              p.billingId
                            );
                            setModalRecord(record);
                            setIsEditMode(false);
                          }}
                        >
                          查看
                        </Button>
                        {p.status === "HOSPITALIZED" && (
                          <Button
                            className="edit"
                            type="primary"
                            size="small"
                            style={{ marginLeft: 4 }}
                            onClick={async () => {
                              const record =
                                await getMedicalRecordByBillingIdAPI(
                                  p.billingId
                                );
                              setModalRecord(record);
                              setIsEditMode(true);
                            }}
                          >
                            编辑
                          </Button>
                        )}
                      </>
                    )
                  }
                >
                  <p>医院：{p.hospital}</p>
                  <p>科室：{p.department}</p>
                  <p>医生：{p.doctorName}</p>
                  <p>预约时间：{p.appointmentTime}</p>
                  <p>
                    状态：{" "}
                    {{
                      scheduled: "待就诊",
                      COMPLETED: "已完成",
                      HOSPITALIZED: "住院中",
                      CANCELLED: "已取消",
                    }[p.status] || p.status}
                  </p>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Col>

      <Modal
        visible={!!modalRecord}
        title={isEditMode ? "编辑病历信息" : "查看病历信息"}
        onCancel={() => setModalRecord(null)}
        footer={null}
        width={700}
      >
        {modalRecord && (
          <MedicalRecordForm
            record={modalRecord}
            isEditMode={isEditMode}
            onCancel={() => setModalRecord(null)}
            onSave={handleSaveMedicalRecord}
          />
        )}
      </Modal>
    </Row>
  );
}

// ======== 病历表单组件 ========
const MedicalRecordForm = ({ record, onSave, onCancel, isEditMode }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (record) {
      form.setFieldsValue({
        ...record,
        admissionTime: record.admissionTime
          ? dayjs(record.admissionTime)
          : null,
        dischargeTime: record.dischargeTime
          ? dayjs(record.dischargeTime)
          : null,
        hospitalized: record.hospitalized || false,
      });
    } else {
      form.resetFields();
    }
  }, [record, form]);

  const handleSave = () => {
    form.validateFields().then((values) => {
      const payload = {
        ...record,
        ...values,
        admissionTime: values.admissionTime
          ? values.admissionTime.toISOString()
          : null,
        dischargeTime: values.dischargeTime
          ? values.dischargeTime.toISOString()
          : null,
      };
      onSave(payload);
    });
  };

  const parseDateTime = (timeStr) => {
    if (!timeStr) return null;
    const trimmed = timeStr.replace(/\.\d{3,6}$/, "");
    return dayjs(trimmed);
  };

  const bedTypeMap = {
    standard: "标准间",
    single: "单人间",
    double: "双人间",
    vip: "VIP/高级床位",
    icu: "重症监护床位",
    maternity: "产科床位",
    pediatric: "儿科床位",
  };

  return (
    <Form form={form} layout="vertical">
      <Form.Item label="姓名" name="name" rules={[{ required: true }]}>
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="性别" name="gender" rules={[{ required: true }]}>
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="电话" name="phone">
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="年龄" name="age">
        <Input type="number" disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="身份证号" name="identityNumber">
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="当前状况" name="currentCondition">
        <Input.TextArea disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="过敏史" name="allergyHistory">
        <Input.TextArea disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="医嘱" name="advice">
        <Input.TextArea disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="药物" name="medications">
        <Input.TextArea disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="是否住院" name="hospitalized" valuePropName="checked">
        <Switch disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="住院时间" name="admissionTime">
        <DatePicker
          showTime
          disabled={!isEditMode}
          style={{ width: "100%" }}
          value={parseDateTime(record.admissionTime)}
        />
      </Form.Item>
      <Form.Item label="出院时间" name="dischargeTime">
        <DatePicker
          showTime
          disabled={!isEditMode}
          style={{ width: "100%" }}
          value={parseDateTime(record.dischargeTime)}
        />
      </Form.Item>
      <Form.Item label="楼栋" name="building">
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="楼层" name="floor">
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="房间号" name="roomNumber">
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="床号" name="bedNumber">
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="房间类型">
        {isEditMode ? (
          <Form.Item name="bedType" noStyle>
            <Input />
          </Form.Item>
        ) : (
          <Input
            value={bedTypeMap[record.bedType] || record.bedType}
            disabled
          />
        )}
      </Form.Item>
      <Form.Item label="床分区" name="bedPartition">
        <Input disabled={!isEditMode} />
      </Form.Item>
      <Form.Item label="账单ID" name="billingId">
        <Input disabled />
      </Form.Item>
      {isEditMode && (
        <Form.Item>
          <Button type="primary" onClick={handleSave}>
            保存
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={onCancel}>
            取消
          </Button>
        </Form.Item>
      )}
    </Form>
  );
};
