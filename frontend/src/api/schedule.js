// src/api/schedule.js

/**
 * 获取指定医生某周排班
 * @param {string} doctorId - 医生 ID
 * @param {string} startDate - 周起始日期, 格式 yyyy-MM-dd
 */
export const getDoctorScheduleAPI = async (doctorId, startDate) => {
  try {
    const res = await fetch(
      `http://localhost:8080/api/schedule/doctor/${doctorId}/week?startDate=${startDate}`
    );

    if (!res.ok) {
      throw new Error(`请求失败: ${res.status}`);
    }

    const data = await res.json();
    return data; // 返回排班数组
  } catch (err) {
    console.error("获取医生周排班失败:", err);
    throw err;
  }
};



// src/api/schedule.js

/**
 * 模拟预约排班
 * @param {string} scheduleId - 排班 ID
 * @returns {Promise<string>} - 返回成功提示
 */
// src/api/appointment.js
// src/api/schedule.js
export const bookScheduleAPI = async (appointmentData) => {
  try {
    const response = await fetch("http://localhost:8080/api/appointments/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(appointmentData),
    });

    if (!response.ok) {
      throw new Error("网络错误或服务器异常");
    }

    const result = await response.json();

    // 如果后端返回成功消息，而不是 id
    if (result && (result.id || result.message === "预约成功")) {
      return result;
    } else {
      throw new Error(result.message || "预约失败");
    }
  } catch (err) {
    console.error("❌ 预约接口出错：", err);
    throw err;
  }
};


export const getUserAppointmentsAPI = async (userId) => {
  try {
    const res = await fetch(
      `http://localhost:8080/api/appointments/user/${encodeURIComponent(userId)}`
    );
    if (!res.ok) throw new Error("网络错误或服务器异常");
    const result = await res.json();
    return result;
  } catch (err) {
    console.error("❌ 获取用户预约出错：", err);
    throw err;
  }
};


// ../api/schedule.js 或直接写在组件里

/**
 * 取消预约
 * @param {string} appointmentId
 * @returns {Promise<Object>}
 */
export const cancelAppointmentAPI = async (appointmentId) => {
  if (!appointmentId) throw new Error("缺少 appointmentId");

  const response = await fetch(
    `http://localhost:8080/api/appointments/cancel/${appointmentId}`,
    {
      method: "POST",
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`请求失败: ${text}`);
  }

  const data = await response.json();
  return data; // 后端返回的 { message, status } 等
};


// schedule.js
export const getAppointmentsByScheduleAPI = async (scheduleId) => {
  const res = await fetch(`http://localhost:8080/api/appointments/getappointment?scheduleId=${encodeURIComponent(scheduleId)}`);
  if (!res.ok) throw new Error("获取预约失败");
  return await res.json();
};


