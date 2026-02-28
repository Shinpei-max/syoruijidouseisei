"use client";

import { CareerSheet } from "@/types/document";

interface Props {
  sheet: CareerSheet;
}

const CIRCLE_NUMBERS = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

export default function CareerSheetPreview({ sheet }: Props) {
  return (
    <div
      className="bg-white text-black text-xs"
      style={{
        fontFamily: '"MS Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif',
        padding: "24px 32px",
        lineHeight: "1.6",
      }}
    >
      {/* タイトル */}
      <h2
        className="text-center font-bold mb-4"
        style={{ fontSize: "18px", letterSpacing: "0.3em" }}
      >
        職 務 経 歴 書
      </h2>

      {/* 日付・氏名（右上） */}
      <div className="text-right mb-5" style={{ fontSize: "11px" }}>
        <div>{(() => {
          const today = new Date();
          return `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
        })()}</div>
        <div>氏名：<span style={{ fontSize: "13px" }}>{sheet.name}</span></div>
      </div>

      {/* 経歴要約 */}
      <SectionBlock title="経歴要約">
        <div
          className="border border-gray-400 p-3 leading-relaxed whitespace-pre-line"
          style={{ minHeight: "60px", fontSize: "11px" }}
        >
          {sheet.summary}
        </div>
      </SectionBlock>

      {/* 活かせるスキル・経験 */}
      <SectionBlock title="活かせるスキル・経験">
        <table className="w-full border-collapse" style={{ fontSize: "11px" }}>
          <tbody>
            {sheet.skills.filter((s) => s).map((skill, i) => (
              <tr key={i}>
                <td
                  className="py-1.5"
                  style={{ borderBottom: "1px dotted #999", paddingLeft: "8px" }}
                >
                  {skill}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionBlock>

      {/* 職務経歴 */}
      <SectionBlock title="職務経歴">
        {sheet.jobs.map((job, i) => (
          <div key={i} className="mb-5">
            {/* 会社名ヘッダー */}
            <div
              className="font-bold mb-1"
              style={{
                fontSize: "12px",
                borderBottom: "2px solid #333",
                paddingBottom: "3px",
                marginBottom: "6px",
              }}
            >
              {CIRCLE_NUMBERS[i] || `(${i + 1})`}　{job.company}　（{job.period}）
            </div>

            {/* 会社情報テーブル */}
            <table
              className="w-full border-collapse mb-2"
              style={{ fontSize: "11px" }}
            >
              <tbody>
                <tr>
                  <td style={labelStyle}>雇用形態</td>
                  <td style={valueStyle}>{job.employment_type}</td>
                  <td style={labelStyle}>資本金</td>
                  <td style={valueStyle}>{job.capital}</td>
                  <td style={labelStyle}>従業員数</td>
                  <td style={valueStyle}>{job.employees}</td>
                </tr>
                <tr>
                  <td style={labelStyle}>事業内容</td>
                  <td colSpan={5} style={valueStyle}>{job.business}</td>
                </tr>
                <tr>
                  <td style={labelStyle}>主要顧客</td>
                  <td colSpan={5} style={valueStyle}>{job.main_clients}</td>
                </tr>
                <tr>
                  <td style={labelStyle}>主要取扱製品</td>
                  <td colSpan={5} style={valueStyle}>{job.main_products}</td>
                </tr>
                {job.sales_style && (
                  <tr>
                    <td style={labelStyle}>営業スタイル</td>
                    <td colSpan={5} style={valueStyle}>{job.sales_style}</td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* 職務内容・実績 */}
            {job.duties && (
              <div className="mb-2">
                <div style={subHeadStyle}>【職務内容】</div>
                <div style={contentStyle}>{job.duties}</div>
              </div>
            )}
            {job.achievements && (
              <div>
                <div style={subHeadStyle}>【実績】</div>
                <div style={contentStyle}>{job.achievements}</div>
              </div>
            )}
          </div>
        ))}
      </SectionBlock>

      {/* 保有資格 */}
      {sheet.qualifications && sheet.qualifications.filter((q) => q).length > 0 && (
        <SectionBlock title="保有資格">
          <table className="w-full border-collapse" style={{ fontSize: "11px" }}>
            <tbody>
              {sheet.qualifications.filter((q) => q).map((q, i) => (
                <tr key={i}>
                  <td
                    className="py-1.5"
                    style={{ borderBottom: "1px dotted #999", paddingLeft: "8px" }}
                  >
                    {q}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionBlock>
      )}

      {/* 自己PR */}
      <SectionBlock title="自己PR">
        <div
          className="border border-gray-400 p-3 leading-relaxed whitespace-pre-line"
          style={{ minHeight: "80px", fontSize: "11px" }}
        >
          {sheet.self_pr}
        </div>
      </SectionBlock>

      <div className="text-right mt-2" style={{ fontSize: "11px" }}>
        以上
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  backgroundColor: "#f0f0f0",
  border: "1px solid #999",
  padding: "3px 6px",
  fontWeight: "bold",
  whiteSpace: "nowrap",
  width: "80px",
};

const valueStyle: React.CSSProperties = {
  border: "1px solid #999",
  padding: "3px 8px",
};

const subHeadStyle: React.CSSProperties = {
  fontWeight: "bold",
  fontSize: "11px",
  marginBottom: "2px",
  marginTop: "4px",
};

const contentStyle: React.CSSProperties = {
  fontSize: "11px",
  paddingLeft: "8px",
  whiteSpace: "pre-line",
  lineHeight: "1.7",
};

function SectionBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <div
        className="flex items-center gap-1 mb-2"
        style={{ borderBottom: "2px solid #333", paddingBottom: "3px" }}
      >
        <span
          className="inline-flex items-center justify-center text-white font-bold"
          style={{
            backgroundColor: "#333",
            borderRadius: "50%",
            width: "16px",
            height: "16px",
            fontSize: "10px",
            flexShrink: 0,
          }}
        >
          ●
        </span>
        <span className="font-bold" style={{ fontSize: "12px" }}>
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}
