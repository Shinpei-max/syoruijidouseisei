import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { Resume, CareerSheet } from "@/types/document";

function generateResumeHTML(resume: Resume, photoUrl?: string | null): string {
  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;

  const stripUnit = (s: string, unit: string) => s.replace(unit, "");

  const educationRows = resume.education
    .map((e) => `
      <tr>
        <td class="year-col">${stripUnit(e.year, "年")}</td>
        <td class="month-col">${stripUnit(e.month, "月")}</td>
        <td>${e.content}</td>
      </tr>`)
    .join("");

  const careerRows = resume.career
    .map((c) => c.content.trim() === "現在に至る"
      ? `<tr>
        <td class="year-col"></td>
        <td class="month-col"></td>
        <td>${c.content}</td>
      </tr>`
      : `<tr>
        <td class="year-col">${stripUnit(c.year, "年")}</td>
        <td class="month-col">${stripUnit(c.month, "月")}</td>
        <td>${c.content}</td>
      </tr>`)
    .join("");

  const licenseRows = resume.licenses.length > 0
    ? resume.licenses.map((l) => `
      <tr>
        <td class="year-col">${stripUnit(l.year, "年")}</td>
        <td class="month-col">${stripUnit(l.month, "月")}</td>
        <td>${l.content}</td>
      </tr>`).join("")
    : `<tr><td colspan="3" style="color:#aaa;">（なし）</td></tr>`;

  const photoHTML = photoUrl
    ? `<img src="${photoUrl}" style="width:68px;height:90px;object-fit:cover;border:1px solid #999;display:block;margin:auto;" />`
    : `<div style="width:68px;height:90px;border:1px solid #999;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:8pt;flex-direction:column;gap:4px;margin:auto;"><span>写真</span><span style="font-size:7pt;">貼付</span></div>`;

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@400;700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4; margin: 12mm 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho", "MS Mincho", serif; font-size: 9pt; color: #000; line-height: 1.5; }
    h1 { text-align: center; font-size: 17pt; font-weight: bold; margin-bottom: 4px; letter-spacing: 12px; }
    .date-line { text-align: right; font-size: 8.5pt; margin-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; }
    td { border: 1px solid #666; padding: 3px 6px; vertical-align: middle; }
    .label { background: #ececec; font-weight: bold; white-space: nowrap; }
    .section-header { background: #e8e8e8; font-weight: bold; text-align: center; font-size: 9pt; }
    .sub-header { background: #f5f5f5; text-align: center; font-size: 8pt; }
    .year-col { width: 40px; text-align: center; }
    .month-col { width: 28px; text-align: center; }
    .name-large { font-size: 13pt; font-weight: bold; padding: 5px 6px; }
    .mt4 { margin-top: 4px; }
  </style>
</head>
<body>
  <h1>履　歴　書</h1>
  <p class="date-line">${dateStr}現在</p>

  <table>
    <tr>
      <td rowspan="5" style="width:82px;text-align:center;vertical-align:middle;">${photoHTML}</td>
      <td class="label" style="width:64px;">ふりがな</td>
      <td colspan="3">${resume.furigana}</td>
    </tr>
    <tr>
      <td class="label">氏　　名</td>
      <td colspan="3" style="font-size:13pt;padding:5px 6px;">${resume.name}</td>
    </tr>
    <tr>
      <td class="label">生年月日</td>
      <td style="width:200px;">${resume.birthdate}（満${resume.age}歳）</td>
      <td class="label" style="width:36px;">性別</td>
      <td>${resume.gender}</td>
    </tr>
    <tr>
      <td class="label">〒</td>
      <td colspan="3">${resume.address_zip}</td>
    </tr>
    <tr>
      <td class="label">現住所</td>
      <td colspan="3">${resume.address}</td>
    </tr>
    <tr>
      <td colspan="5">
        電話：${resume.phone}　　携帯：${resume.mobile}　　E-mail：${resume.email}
      </td>
    </tr>
  </table>

  <table class="mt4">
    <tr>
      <td class="year-col label" style="text-align:center;">年</td>
      <td class="month-col label" style="text-align:center;">月</td>
      <td class="section-header">学　歴　・　職　歴　（各別にまとめて書く）</td>
    </tr>
    <tr><td colspan="3" class="sub-header">学　歴</td></tr>
    ${educationRows}
    <tr><td colspan="3" class="sub-header">職　歴</td></tr>
    ${careerRows}
    <tr>
      <td class="year-col"></td>
      <td class="month-col"></td>
      <td style="border:1px solid #666;padding:3px 6px;text-align:right;font-size:8pt;">以上</td>
    </tr>
  </table>

  <table class="mt4">
    <tr><td class="label" style="width:64px;">賞　　罰</td><td>${resume.awards || "なし"}</td></tr>
  </table>

  <table class="mt4">
    <tr>
      <td class="year-col label" style="text-align:center;">年</td>
      <td class="month-col label" style="text-align:center;">月</td>
      <td class="section-header">免許・資格</td>
    </tr>
    ${licenseRows}
  </table>

  <table class="mt4">
    <tr>
      <td class="label" style="width:64px;">健康状態</td>
      <td>${resume.health || "良好"}</td>
    </tr>
    <tr>
      <td colspan="2" style="padding:0;border:none;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td class="label" style="white-space:nowrap;">扶養家族数（配偶者除く）</td>
            <td style="width:40px;border:1px solid #666;padding:3px 6px;">${resume.dependents}</td>
            <td class="label" style="width:48px;">配偶者</td>
            <td style="width:40px;border:1px solid #666;padding:3px 6px;">${resume.spouse}</td>
            <td class="label" style="white-space:nowrap;">配偶者扶養義務</td>
            <td style="border:1px solid #666;padding:3px 6px;">${resume.spouse_support}</td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

  ${resume.notes ? `
  <table class="mt4">
    <tr>
      <td class="label" style="width:64px;vertical-align:top;padding-top:5px;">備　　考</td>
      <td style="min-height:48px;">${resume.notes}</td>
    </tr>
  </table>` : ""}
</body>
</html>`;
}

const CIRCLE_NUMBERS = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];

function generateCareerHTML(sheet: CareerSheet): string {
  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;

  const skillsHTML = sheet.skills
    .filter((s) => s)
    .map((s) => `<tr><td style="padding:5px 8px;border:none;border-bottom:1px dotted #999;">${s}</td></tr>`)
    .join("");

  const jobsHTML = sheet.jobs
    .map((job, i) => `
    <div class="job-block">
      <div class="job-header">${CIRCLE_NUMBERS[i] || `(${i + 1})`}　${job.company}　（${job.period}）</div>
      <table>
        <tr>
          <td class="label" style="width:80px;">雇用形態</td>
          <td>${job.employment_type}</td>
          <td class="label" style="width:52px;">資本金</td>
          <td>${job.capital}</td>
          <td class="label" style="width:58px;">従業員数</td>
          <td>${job.employees}</td>
        </tr>
        <tr>
          <td class="label">事業内容</td>
          <td colspan="5">${job.business}</td>
        </tr>
        <tr>
          <td class="label">主要顧客</td>
          <td colspan="5">${job.main_clients}</td>
        </tr>
        <tr>
          <td class="label">主要取扱製品</td>
          <td colspan="5">${job.main_products}</td>
        </tr>
        ${job.sales_style ? `<tr><td class="label">営業スタイル</td><td colspan="5">${job.sales_style}</td></tr>` : ""}
      </table>
      ${job.duties ? `<p class="sub-head">【職務内容】</p><p class="content-text">${job.duties}</p>` : ""}
      ${job.achievements ? `<p class="sub-head">【実績】</p><p class="content-text">${job.achievements}</p>` : ""}
    </div>`)
    .join("");

  const qualificationsHTML = sheet.qualifications
    .filter((q) => q)
    .map((q) => `<tr><td style="padding:5px 8px;border:none;border-bottom:1px dotted #999;">${q}</td></tr>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@400;700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4; margin: 12mm 14mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho", "MS Mincho", serif; font-size: 9pt; color: #000; line-height: 1.6; }
    h1 { text-align: center; font-size: 17pt; font-weight: bold; margin-bottom: 6px; letter-spacing: 10px; }
    .meta { text-align: right; margin-bottom: 12px; font-size: 9pt; }
    .meta .name { font-size: 11pt; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 2px; }
    td { border: 1px solid #999; padding: 3px 6px; vertical-align: top; font-size: 9pt; }
    .label { background: #f0f0f0; font-weight: bold; white-space: nowrap; }
    .section { margin-bottom: 10px; }
    .section-title { display: flex; align-items: center; gap: 5px; border-bottom: 2px solid #333; padding-bottom: 3px; margin-bottom: 5px; font-weight: bold; font-size: 10pt; }
    .bullet { background: #333; color: #fff; border-radius: 50%; width: 14px; height: 14px; display: inline-flex; align-items: center; justify-content: center; font-size: 8pt; flex-shrink: 0; }
    .job-block { margin-bottom: 12px; }
    .job-header { font-weight: bold; font-size: 10pt; border-bottom: 2px solid #333; padding-bottom: 3px; margin-bottom: 5px; }
    .sub-head { font-weight: bold; font-size: 9pt; margin-top: 4px; margin-bottom: 2px; }
    .content-text { font-size: 9pt; padding-left: 8px; white-space: pre-line; line-height: 1.7; margin-bottom: 4px; }
    .box { border: 1px solid #999; padding: 8px; min-height: 50px; white-space: pre-line; line-height: 1.7; font-size: 9pt; }
    .dotted-table { width: 100%; border-collapse: collapse; }
    .footer { text-align: right; margin-top: 6px; font-size: 9pt; }
  </style>
</head>
<body>
  <h1>職 務 経 歴 書</h1>
  <div class="meta">
    <div>${dateStr}</div>
    <div style="font-size:11pt;">氏名：${sheet.name}</div>
  </div>

  <div class="section">
    <div class="section-title"><span class="bullet">●</span>経歴要約</div>
    <div class="box">${sheet.summary}</div>
  </div>

  <div class="section">
    <div class="section-title"><span class="bullet">●</span>活かせるスキル・経験</div>
    <table class="dotted-table">${skillsHTML}</table>
  </div>

  <div class="section">
    <div class="section-title"><span class="bullet">●</span>職務経歴</div>
    ${jobsHTML}
  </div>

  ${sheet.qualifications.filter(q => q).length > 0 ? `
  <div class="section">
    <div class="section-title"><span class="bullet">●</span>保有資格</div>
    <table class="dotted-table">${qualificationsHTML}</table>
  </div>` : ""}

  <div class="section">
    <div class="section-title"><span class="bullet">●</span>自己PR</div>
    <div class="box">${sheet.self_pr}</div>
  </div>

  <p class="footer">以上</p>
</body>
</html>`;
}

export async function POST(request: NextRequest) {
  let browser;
  try {
    const { type, data, photoUrl } = await request.json();

    if (!type || !data) {
      return NextResponse.json(
        { error: "必要なパラメータが不足しています" },
        { status: 400 }
      );
    }

    let html: string;
    let filename: string;

    if (type === "resume") {
      html = generateResumeHTML(data as Resume, photoUrl);
      filename = "履歴書.pdf";
    } else if (type === "career") {
      html = generateCareerHTML(data as CareerSheet);
      filename = "職務経歴書.pdf";
    } else {
      return NextResponse.json(
        { error: "typeはresumeまたはcareerを指定してください" },
        { status: 400 }
      );
    }

    browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "10mm", bottom: "10mm", left: "10mm", right: "10mm" },
    });

    await browser.close();

    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
      },
    });
  } catch (error) {
    if (browser) await browser.close();
    console.error("PDF generation error:", error);
    return NextResponse.json(
      { error: "PDFの生成に失敗しました" },
      { status: 500 }
    );
  }
}
