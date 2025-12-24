export const createMedicalRecordAPI = async (record) => {

  const response = await fetch("http://localhost:8080/api/medical-records", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error("创建病历失败：" + errorText);
  }

  return await response.json();
};
