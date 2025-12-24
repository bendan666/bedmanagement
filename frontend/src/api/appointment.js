export const getAppointmentsByDoctorAPI = async (doctorId) => {
  const url = `http://localhost:8080/api/appointments/byDoctor?doctorId=${doctorId}`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!res.ok) throw new Error(`请求失败，状态码 ${res.status}`);

    const data = await res.json();
    console.log('data',data);
    return data;
  } catch (err) {
    console.error("获取预约病人失败：", err);
    throw err;
  }
};

// src/api/appointment.js
export const getAllAppointmentsAPI = async () => {
  const url = `http://localhost:8080/api/appointments/all`; // 后端提供获取全部预约的接口
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error(`请求失败，状态码 ${res.status}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("获取所有预约失败：", err);
    throw err;
  }
};
// 更新病历表
export const updateMedicalRecordAPI = async (record) => {
  try {
    const res = await fetch(`http://localhost:8080/api/medical-records/update`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(record),
    });

    if (!res.ok) {
      throw new Error(`更新病历失败，状态码 ${res.status}`);
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("更新病历表接口错误:", err);
    throw err;
  }
};

// src/api/medicalRecord.js

export const getMedicalRecordByBillingIdAPI = async (billingId) => {
  if (!billingId) return null;

  try {
    const response = await fetch(
      `http://localhost:8080/api/medical-records?billingId=${encodeURIComponent(billingId)}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error("获取病历失败");
    }

    const data = await response.json();
    return data; // 返回单个病历对象
  } catch (err) {
    console.error("getMedicalRecordByBillingIdAPI error:", err);
    return null;
  }
};
