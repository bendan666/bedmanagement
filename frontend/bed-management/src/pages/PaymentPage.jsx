import React, { useEffect, useState } from "react";
import { Card, Button, Spin, message, Modal, Input } from "antd";
import { WalletOutlined } from "@ant-design/icons";
import useUserStore from "../store/useUserStore";
import {
  getPaymentCardAPI,
  createPaymentCardAPI,
  rechargePaymentCardAPI,
  purchaseInsuranceAPI,
} from "../api/payment";
import "./PaymentPage.css";

const PaymentPage = () => {
  const { user } = useUserStore();
  const [loading, setLoading] = useState(true);
  const [paymentCard, setPaymentCard] = useState(null);
  const [creatingCard, setCreatingCard] = useState(false);
  const [rechargeVisible, setRechargeVisible] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState("");
  const [rechargeCardNumber, setRechargeCardNumber] = useState("");
  const [rechargePin, setRechargePin] = useState("");
  const [processingRecharge, setProcessingRecharge] = useState(false);
  const [processingInsurance, setProcessingInsurance] = useState(false);
  const [insufficientBalanceVisible, setInsufficientBalanceVisible] =
    useState(false);

  useEffect(() => {
    const fetchPaymentCard = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const card = await getPaymentCardAPI(user.id);
        setPaymentCard(card || null);
      } catch (err) {
        console.error(err);
        message.error("获取支付卡失败");
      } finally {
        setLoading(false);
      }
    };
    fetchPaymentCard();
  }, [user]);

  const handleCreateCard = async () => {
    if (!user) return;
    setCreatingCard(true);

    try {
      const al = Number(user.accessLevel);
      const isEmployee =
        Number.isFinite(al) && al >= 1 && al <= 6 && al !== 5 ? true : false;

      const card = await createPaymentCardAPI({ userId: user.id, isEmployee });
      setPaymentCard(card);
      message.success("支付卡创建成功");
    } catch (err) {
      console.error(err);
      message.error("创建支付卡失败");
    } finally {
      setCreatingCard(false);
    }
  };

  const handleRecharge = async () => {
    if (!rechargeCardNumber || !rechargePin || !rechargeAmount) {
      return message.warning("请完整填写信息");
    }
    setProcessingRecharge(true);
    try {
      const updatedCard = await rechargePaymentCardAPI({
        cardNumber: rechargeCardNumber,
        pin: rechargePin,
        amount: Number(rechargeAmount),
      });
      setPaymentCard(updatedCard);
      message.success("充值成功");
      setRechargeVisible(false);
      setRechargeAmount("");
      setRechargeCardNumber("");
      setRechargePin("");
    } catch (err) {
      console.error(err);
      message.error("充值失败，请检查卡号或 PIN");
    } finally {
      setProcessingRecharge(false);
    }
  };

  const handlePurchaseInsurance = async () => {
    const insuranceCost = 418;
    if (!paymentCard) return;

    if ((paymentCard.balance || 0) < insuranceCost) {
      setInsufficientBalanceVisible(true); // 控制弹窗显示
      return;
    }

    setProcessingInsurance(true);
    try {
      const updatedCard = await purchaseInsuranceAPI({
        userId: user.id,
        amount: insuranceCost,
      });
      setPaymentCard(updatedCard);
      message.success("医保购买成功");
    } catch (err) {
      console.error(err);
      message.error("医保购买失败");
    } finally {
      setProcessingInsurance(false);
    }
  };

  if (loading)
    return (
      <div className="payment-loading">
        <Spin tip="加载中..." />
      </div>
    );

  return (
    <div className="payment-container">
      <Card
        title={
          <span>
            <WalletOutlined style={{ marginRight: 8 }} />
            我的支付卡
          </span>
        }
        className="payment-card"
      >
        {paymentCard ? (
          <div className="card-visual">
            <div className="card-top">
              <div className="card-logo">🏦 HealthPay</div>
              <div className="card-type">
                {paymentCard.isEmployee ? "职工卡" : "普通卡"}
              </div>
            </div>

            <div className="card-balance">
              ￥{paymentCard.balance || "0.00"}
            </div>

            <div className="card-details">
              <p>用户名：{user.username}</p>
              <p>
                医保状态：{paymentCard.hasInsurance ? "已购买" : "未购买"}{" "}
                {!paymentCard.hasInsurance && (
                  <Button
                    type="primary"
                    size="small"
                    onClick={handlePurchaseInsurance}
                    loading={processingInsurance}
                  >
                    购买医保
                  </Button>
                )}
              </p>
              <p>
                上次收支：
                {paymentCard.lastPaymentTime
                  ? new Date(paymentCard.lastPaymentTime).toLocaleString()
                  : "暂无"}
              </p>
              <p>等级：{paymentCard.userLevel || "未知"}</p>
              <p>用户ID：{paymentCard.userId}</p>
            </div>

            <div style={{ marginTop: 20 }}>
              <Button type="default" onClick={() => setRechargeVisible(true)}>
                充值
              </Button>
            </div>
          </div>
        ) : (
          <div className="no-card">
            <p>未创建支付卡</p>
            <Button
              type="primary"
              loading={creatingCard}
              onClick={handleCreateCard}
            >
              创建支付卡
            </Button>
          </div>
        )}
      </Card>

      {/* 充值弹窗 */}
      <Modal
        title="充值"
        visible={rechargeVisible}
        onCancel={() => setRechargeVisible(false)}
        cancelText="取消"
        onOk={handleRecharge}
        okText="提交"
        confirmLoading={processingRecharge}
      >
        <Input
          placeholder="银行卡号"
          value={rechargeCardNumber}
          onChange={(e) => setRechargeCardNumber(e.target.value)}
          style={{ marginBottom: 10 }}
        />
        <Input.Password
          placeholder="PIN"
          value={rechargePin}
          onChange={(e) => setRechargePin(e.target.value)}
          style={{ marginBottom: 10 }}
        />
        <Input
          placeholder="充值金额"
          value={rechargeAmount}
          type="number"
          onChange={(e) => setRechargeAmount(e.target.value)}
        />
      </Modal>
      <Modal
        title="余额不足"
        open={insufficientBalanceVisible}
        onCancel={() => setInsufficientBalanceVisible(false)}
        onOk={() => setInsufficientBalanceVisible(false)}
        okText="知道了"
        cancelButtonProps={{ style: { display: "none" } }}
      >
        当前余额不足以购买医保（需要 ￥418元），请先充值。
      </Modal>
    </div>
  );
};

export default PaymentPage;
