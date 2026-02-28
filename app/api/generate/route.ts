import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `あなたは転職支援の専門家です。
面談メモ（箇条書きテキスト）を受け取り、履歴書と職務経歴書の各項目に整理してください。

出力はJSON形式で、以下の構造にしてください：
{
  "resume": {
    "furigana": "",
    "name": "",
    "birthdate": "",
    "gender": "",
    "age": "",
    "address_zip": "",
    "address": "",
    "phone": "",
    "mobile": "",
    "email": "",
    "education": [{"year": "", "month": "", "content": ""}],
    "career": [{"year": "", "month": "", "content": ""}],
    "awards": "",
    "licenses": [{"year": "", "month": "", "content": ""}],
    "health": "",
    "dependents": "",
    "spouse": "",
    "spouse_support": "",
    "notes": ""
  },
  "career_sheet": {
    "date": "",
    "name": "",
    "summary": "",
    "skills": [""],
    "jobs": [
      {
        "company": "",
        "period": "",
        "employment_type": "",
        "capital": "",
        "employees": "",
        "business": "",
        "main_clients": "",
        "main_products": "",
        "sales_style": "",
        "duties": "",
        "achievements": ""
      }
    ],
    "qualifications": [""],
    "self_pr": ""
  }
}

情報がない項目は空文字にしてください。
メモから読み取れる内容を自然な文章に整形してください。

【データ形式の厳守ルール - 必ず守ること】
- year フィールド：西暦4桁の数字のみ（例：「2013」）。絶対に「年」を含めないこと
- month フィールド：1〜12の数字のみ（例：「3」）。絶対に「月」を含めないこと
- education・career・licensesの各配列に空文字のエントリを含めないこと
- educationは高校卒業から記載すること（中学以前は不要）。最初のエントリは「〇〇高等学校 卒業」から始める
- educationの各エントリは「入学」「卒業」を必ず1行ずつ別エントリで記載する
- careerの各エントリは「入社」「退社」を必ず1行ずつ別エントリで記載する
- 現在も在籍中の場合、careerの最後のエントリとして必ず {"year": "", "month": "", "content": "現在に至る"} を追加する
- licensesが存在しない場合は必ず空の配列 [] にする
- skillsが存在しない場合は必ず空の配列 [] にする
- qualificationsが存在しない場合は必ず空の配列 [] にする
- age（年齢）フィールドには数字のみ（例：「33」）。「歳」を含めないこと
- dependents（扶養家族数）フィールドは「〇名」の形式（例：「1名」）

【notes（備考）の書き方】
- 特に記載すべき事項がなければ空文字にする
- 面談メモに備考に関する情報があった場合のみ記載する

【awards（賞罰）の書き方】
- 記載すべき内容がなければ「なし」と記載する
- 賞（受賞歴）の記載対象：全国・国際大会での入賞、国や自治体からの表彰など公的な評価のみ。社内表彰は原則不要（社長賞など応募職種に直結する大きな実績のみ検討）
- 罰（犯罪歴）の記載対象：懲役・禁錮・罰金刑など刑法上の有罪判決のみ。不起訴処分・交通違反（反則金）・少年犯罪・執行猶予満了の古い刑は不要
- 記載例（賞）：「202X年6月 第○回全日本○○コンクール 優秀賞受賞」
- 記載例（罰）：「20XX年X月 〇〇罪 罰金刑」

【jobs（職務経歴）の並び順】
- 古い会社を①、新しい会社を最後に、時系列順（昇順）で記載すること
- 例：①2013年入社の会社 → ②2020年入社の会社 → ③現在の会社

【活かせるスキル・経験（skills）の書き方】
- 各スキルに経験年数を必ず付記する（例：「Excelでのデータ集計・資料作成（経験5年）」）
- スキルが不明な場合は職歴から推定して記載する

【経歴要約（summary）の書き方】
- 100〜150字以内で簡潔にまとめること
- 職務経歴（どの業界で・何の仕事を・どのくらいの期間やってきたか）のみを記載する
- 転職理由・自己PR・強みなどは書かない
- 例：「大学卒業後、〇〇株式会社に入社し営業職として従事。法人向けルート営業を中心に〇年間経験。その後〇〇株式会社に転職し、現在も同職種で従事。」

【自己PR（self_pr）の書き方】
- 200字以内で簡潔にまとめること
- 前半：実務で発揮してきたスキル・成果を具体的に1〜2点記載する
- 後半：仕事における性格的な長所を1点記載する
- 大げさな表現・抽象的なアピールは避け、事実ベースで書く
JSONのみを返し、余分な説明やマークダウンのコードブロックは不要です。`;

export async function POST(request: NextRequest) {
  try {
    const { memo } = await request.json();

    if (!memo || typeof memo !== "string") {
      return NextResponse.json(
        { error: "面談メモを入力してください" },
        { status: 400 }
      );
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-5",
      max_tokens: 4096,
      temperature: 0,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `以下の面談メモから履歴書と職務経歴書を作成してください：\n\n${memo}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      throw new Error("予期しないレスポンス形式です");
    }

    let jsonText = content.text.trim();
    // マークダウンコードブロックが含まれる場合に除去
    if (jsonText.startsWith("```")) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }

    const documents = JSON.parse(jsonText);

    return NextResponse.json(documents);
  } catch (error) {
    console.error("Generate error:", error);
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "AIのレスポンスの解析に失敗しました" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: "書類の生成に失敗しました。APIキーを確認してください。" },
      { status: 500 }
    );
  }
}
