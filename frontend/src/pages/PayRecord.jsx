import React, { useEffect, useState } from "react";
import { Table, Card, message, Spin, Descriptions } from "antd"; // ✅ Descriptions 用于展示银行卡信息
import { getPayRecordsAPI, getDefaultBankCardAPI } from "../api/payrecord";
import "./PayRecord.css";

const PayRecord = () => {
  const [records, setRecords] = useState([]); // 存放收支记录
  const [loading, setLoading] = useState(false); // 加载流水表格状态
  const [bankCard, setBankCard] = useState(null); // 存放银行卡信息
  const [bankLoading, setBankLoading] = useState(false); // 加载银行卡状态

  const columns = [
    {
      title: "时间",
      dataIndex: "createdTime",
      key: "createdTime",
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: "类型",
      dataIndex: "type",
      key: "type",
      render: (text) => (text === "INCOME" ? "收入" : "支出"),
    },
    { title: "金额（元）", dataIndex: "amount", key: "amount" },
    { title: "付款支付卡号", dataIndex: "payerCardId", key: "payerCardId" },
    { title: "收款卡号ID", dataIndex: "receiverCardId", key: "receiverCardId" },
    { title: "描述", dataIndex: "remarks", key: "remarks" },
  ];

  // ✅ 获取银行卡信息
  useEffect(() => {
    const fetchCard = async () => {
      setBankLoading(true);
      try {
        const card = await getDefaultBankCardAPI();
        setBankCard(card);
      } catch (err) {
        console.error(err);
        message.error("加载默认银行卡失败");
      } finally {
        setBankLoading(false);
      }
    };
    fetchCard();
  }, []);

  // ✅ 获取收支流水
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getPayRecordsAPI();
        if (!Array.isArray(data)) {
          console.error("API 返回数据不是数组:", data);
          setRecords([]);
        } else {
          setRecords(data);
        }
      } catch (err) {
        console.error(err);
        message.error("加载医院收支记录失败");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="payrecord-page">
      {/* 银行卡信息展示 */}
      <Card title="💳 银行卡信息" className="bankcard-card">
        <Spin spinning={bankLoading}>
          {bankCard ? (
            <Descriptions column={1}>
              <Descriptions.Item label="卡号">
                {bankCard.cardNumber}
              </Descriptions.Item>
              <Descriptions.Item label="余额（元）">
                {bankCard.balance}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                {{
                  ACTIVE: "正常",
                  LOCKED: "锁定",
                  EXPIRED: "过期",
                }[bankCard.status] || bankCard.status}
              </Descriptions.Item>

              <Descriptions.Item label="所属医院">
                {bankCard.hospital}
              </Descriptions.Item>
              <Descriptions.Item label="最近交易金额">
                {bankCard.lastTransactionAmount}元
              </Descriptions.Item>
              <Descriptions.Item label="最近交易时间">
                {bankCard.lastTransactionTime
                  ? new Date(bankCard.lastTransactionTime).toLocaleString()
                  : "-"}
              </Descriptions.Item>
            </Descriptions>
          ) : (
            <div>暂无银行卡信息</div>
          )}
        </Spin>
      </Card>

      {/* 收支流水表格 */}
      <Card title="🏥 医院收支流水" className="payrecord-card">
        <Spin spinning={loading}>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={records}
            pagination={{ pageSize: 10 }}
            className="payrecord-table"
          />
        </Spin>
      </Card>
    </div>
  );
};

export default PayRecord;
