"use client";

import { Resume } from "@/types/document";

interface Props {
  resume: Resume;
  photoUrl?: string | null;
}

export default function ResumePreview({ resume, photoUrl }: Props) {
  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;

  // 空エントリを除去・年月から単位を除去する正規化
  const education = (resume.education || []).filter((e) => e.content?.trim());
  const career = (resume.career || []).filter((e) => e.content?.trim());
  const licenses = (resume.licenses || []).filter((l) => l.content?.trim());
  const stripY = (s: string) => (s || "").replace("年", "").trim();
  const stripM = (s: string) => (s || "").replace("月", "").trim();
  return (
    <div
      className="bg-white text-black"
      style={{
        fontFamily: '"MS Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif',
        padding: "20px 28px",
        fontSize: "11px",
        lineHeight: "1.5",
      }}
    >
      {/* タイトル */}
      <h2
        className="text-center font-bold mb-1"
        style={{ fontSize: "18px", letterSpacing: "0.5em" }}
      >
        履　歴　書
      </h2>
      <p className="text-right mb-3" style={{ fontSize: "10px" }}>
        {dateStr}現在
      </p>

      {/* 基本情報テーブル */}
      <table className="w-full border-collapse mb-0" style={{ borderColor: "#666" }}>
        <tbody>
          {/* ふりがな・写真 */}
          <tr>
            <td
              rowSpan={5}
              style={{
                ...cell,
                width: "80px",
                textAlign: "center",
                verticalAlign: "middle",
              }}
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="証明写真"
                  style={{ width: "68px", height: "90px", objectFit: "cover", margin: "auto", display: "block", border: "1px solid #999" }}
                />
              ) : (
                <div
                  style={{
                    width: "68px",
                    height: "90px",
                    border: "1px solid #999",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#aaa",
                    fontSize: "10px",
                    margin: "auto",
                    flexDirection: "column",
                    gap: "2px",
                  }}
                >
                  <span>写真</span>
                  <span style={{ fontSize: "8px" }}>貼付</span>
                </div>
              )}
            </td>
            <td style={{ ...labelCell, width: "64px" }}>ふりがな</td>
            <td colSpan={3} style={cell}>{resume.furigana}</td>
          </tr>
          {/* 氏名 */}
          <tr>
            <td style={labelCell}>氏　　名</td>
            <td colSpan={3} style={{ ...cell, fontSize: "14px", padding: "4px 8px" }}>
              {resume.name}
            </td>
          </tr>
          {/* 生年月日・性別 */}
          <tr>
            <td style={labelCell}>生年月日</td>
            <td style={{ ...cell, width: "200px" }}>{resume.birthdate}（満{resume.age}歳）</td>
            <td style={{ ...labelCell, width: "36px" }}>性別</td>
            <td style={cell}>{resume.gender}</td>
          </tr>
          {/* 郵便番号 */}
          <tr>
            <td style={labelCell}>〒</td>
            <td colSpan={3} style={cell}>{resume.address_zip}</td>
          </tr>
          {/* 現住所 */}
          <tr>
            <td style={labelCell}>現住所</td>
            <td colSpan={3} style={cell}>{resume.address}</td>
          </tr>
          {/* 連絡先 */}
          <tr>
            <td colSpan={5} style={cell}>
              <div className="flex gap-6">
                <span>電話：{resume.phone}</span>
                <span>携帯：{resume.mobile}</span>
                <span>E-mail：{resume.email}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* 学歴・職歴 */}
      <table className="w-full border-collapse mt-2" style={{ borderColor: "#666" }}>
        <tbody>
          <tr>
            <td style={{ ...labelCell, width: "40px", textAlign: "center" }}>年</td>
            <td style={{ ...labelCell, width: "28px", textAlign: "center" }}>月</td>
            <td
              style={{
                ...cell,
                backgroundColor: "#e8e8e8",
                textAlign: "center",
                fontWeight: "bold",
                fontSize: "11px",
              }}
            >
              学　歴　・　職　歴　（各別にまとめて書く）
            </td>
          </tr>

          {/* 学歴 */}
          <tr>
            <td
              colSpan={3}
              style={{ ...cell, backgroundColor: "#f5f5f5", textAlign: "center", fontSize: "10px" }}
            >
              学　歴
            </td>
          </tr>
          {education.map((e, i) => (
            <tr key={i}>
              <td style={{ ...cell, textAlign: "center" }}>{stripY(e.year)}</td>
              <td style={{ ...cell, textAlign: "center" }}>{stripM(e.month)}</td>
              <td style={cell}>{e.content}</td>
            </tr>
          ))}

          {/* 職歴 */}
          <tr>
            <td
              colSpan={3}
              style={{ ...cell, backgroundColor: "#f5f5f5", textAlign: "center", fontSize: "10px" }}
            >
              職　歴
            </td>
          </tr>
          {career.map((c, i) => {
            const isSpecial = c.content.trim() === "現在に至る";
            return isSpecial ? (
              <tr key={i}>
                <td style={{ ...cell, textAlign: "center" }}></td>
                <td style={{ ...cell, textAlign: "center" }}></td>
                <td style={cell}>{c.content}</td>
              </tr>
            ) : (
              <tr key={i}>
                <td style={{ ...cell, textAlign: "center" }}>{stripY(c.year)}</td>
                <td style={{ ...cell, textAlign: "center" }}>{stripM(c.month)}</td>
                <td style={cell}>{c.content}</td>
              </tr>
            );
          })}

          <tr>
            <td style={{ ...cell, textAlign: "center" }}></td>
            <td style={{ ...cell, textAlign: "center" }}></td>
            <td style={{ ...cell, textAlign: "right", fontSize: "10px" }}>以上</td>
          </tr>
        </tbody>
      </table>

      {/* 賞罰 */}
      <table className="w-full border-collapse mt-2">
        <tbody>
          <tr>
            <td style={{ ...labelCell, width: "64px" }}>賞　　罰</td>
            <td style={cell}>{resume.awards || "なし"}</td>
          </tr>
        </tbody>
      </table>

      {/* 免許・資格 */}
      <table className="w-full border-collapse mt-2">
        <tbody>
          <tr>
            <td style={{ ...labelCell, width: "40px", textAlign: "center" }}>年</td>
            <td style={{ ...labelCell, width: "28px", textAlign: "center" }}>月</td>
            <td
              style={{
                ...cell,
                backgroundColor: "#e8e8e8",
                textAlign: "center",
                fontWeight: "bold",
                fontSize: "11px",
              }}
            >
              免許・資格
            </td>
          </tr>
          {licenses.length > 0 ? (
            licenses.map((l, i) => (
              <tr key={i}>
                <td style={{ ...cell, textAlign: "center" }}>{stripY(l.year)}</td>
                <td style={{ ...cell, textAlign: "center" }}>{stripM(l.month)}</td>
                <td style={cell}>{l.content}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={3} style={{ ...cell, color: "#aaa" }}>（なし）</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* 健康状態・扶養 */}
      <table className="w-full border-collapse mt-2">
        <tbody>
          <tr>
            <td style={{ ...labelCell, width: "64px" }}>健康状態</td>
            <td style={cell}>{resume.health || "良好"}</td>
          </tr>
          <tr>
            <td
              colSpan={2}
              style={{ padding: 0, border: "none" }}
            >
              <table className="w-full border-collapse">
                <tbody>
                  <tr>
                    <td style={{ ...labelCell, whiteSpace: "nowrap" }}>
                      扶養家族数（配偶者除く）
                    </td>
                    <td style={{ ...cell, width: "40px" }}>{resume.dependents}</td>
                    <td style={{ ...labelCell, width: "48px" }}>配偶者</td>
                    <td style={{ ...cell, width: "40px" }}>{resume.spouse}</td>
                    <td style={{ ...labelCell, whiteSpace: "nowrap" }}>
                      配偶者扶養義務
                    </td>
                    <td style={cell}>{resume.spouse_support}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>

      {/* 備考 */}
      <table className="w-full border-collapse mt-2">
        <tbody>
          <tr>
            <td style={{ ...labelCell, width: "64px", verticalAlign: "top", paddingTop: "6px" }}>
              備　　考
            </td>
            <td style={{ ...cell, minHeight: "48px" }}>{resume.notes}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

const cell: React.CSSProperties = {
  border: "1px solid #666",
  padding: "3px 8px",
};

const labelCell: React.CSSProperties = {
  border: "1px solid #666",
  padding: "3px 6px",
  backgroundColor: "#ececec",
  fontWeight: "bold",
  whiteSpace: "nowrap",
};
