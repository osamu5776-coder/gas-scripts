/**
 * 売上データを月ごとに集計し、月次サマリーシートへ書き込む。
 * 同時に棒グラフを更新する。
 * 毎朝9時のトリガーから呼び出されるメイン関数。
 */
function updateSummaryDashboard() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // --- 1. 売上データ読み込み ---
  const dataSheet = ss.getSheetByName("売上データ");
  if (!dataSheet) {
    throw new Error("「売上データ」シートが見つかりません。");
  }

  const lastRow = dataSheet.getLastRow();
  // ヘッダー行（1行目）を除いてデータがない場合は終了
  if (lastRow < 2) {
    Logger.log("売上データが0件のため処理を終了します。");
    return;
  }

  // A〜D列をまとめて取得（2行目から最終行まで）
  const rawData = dataSheet.getRange(2, 1, lastRow - 1, 4).getValues();

  // --- 2. 月ごとに集計 ---
  // key: "YYYY年M月" / value: { total: 合計金額, count: 件数 }
  const monthlyMap = {};

  rawData.forEach(function (row) {
    const dateVal = row[0];
    const amount  = row[3];

    // 日付・金額が空の行はスキップ
    if (!dateVal || amount === "" || amount === null) return;

    const date = new Date(dateVal);
    const key  = date.getFullYear() + "年" + (date.getMonth() + 1) + "月";

    if (!monthlyMap[key]) {
      monthlyMap[key] = { total: 0, count: 0, sortKey: date.getFullYear() * 100 + (date.getMonth() + 1) };
    }
    monthlyMap[key].total += Number(amount);
    monthlyMap[key].count += 1;
  });

  // 月順（昇順）にソート
  const sortedMonths = Object.keys(monthlyMap).sort(function (a, b) {
    return monthlyMap[a].sortKey - monthlyMap[b].sortKey;
  });

  // --- 3. 月次サマリーシートへ書き込み ---
  let summarySheet = ss.getSheetByName("月次サマリー");
  if (!summarySheet) {
    summarySheet = ss.insertSheet("月次サマリー");
  }

  // 毎回クリアして書き直す
  summarySheet.clearContents();

  // ヘッダー行
  summarySheet.getRange(1, 1, 1, 3).setValues([["月", "合計売上", "件数"]]);

  // データ行
  const outputRows = sortedMonths.map(function (month) {
    return [month, monthlyMap[month].total, monthlyMap[month].count];
  });
  if (outputRows.length > 0) {
    summarySheet.getRange(2, 1, outputRows.length, 3).setValues(outputRows);
  }

  // 合計売上列を通貨形式で表示
  summarySheet.getRange(2, 2, outputRows.length, 1)
    .setNumberFormat("¥#,##0");

  // --- 4. 棒グラフの作成・更新 ---
  updateBarChart(summarySheet, outputRows.length);

  Logger.log("月次サマリーを更新しました。対象月数: " + outputRows.length);
}

/**
 * 月次サマリーシート上に月次売上の棒グラフを作成（既存グラフは削除して再生成）する。
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet - 月次サマリーシート
 * @param {number} dataRowCount - データ行数（ヘッダーを除く）
 */
function updateBarChart(sheet, dataRowCount) {
  // 既存グラフをすべて削除
  sheet.getCharts().forEach(function (chart) {
    sheet.removeChart(chart);
  });

  if (dataRowCount === 0) return;

  // グラフのデータ範囲：A列（月）と B列（合計売上）
  const dataRange = sheet.getRange(1, 1, dataRowCount + 1, 2);

  const chart = sheet.newChart()
    .setChartType(Charts.ChartType.COLUMN)
    .addRange(dataRange)
    .setOption("title", "月次売上推移")
    .setOption("hAxis.title", "月")
    .setOption("vAxis.title", "売上金額（円）")
    .setOption("legend.position", "none")
    .setOption("width", 700)
    .setOption("height", 400)
    // グラフをシートのE2セル付近に配置
    .setPosition(2, 5, 0, 0)
    .build();

  sheet.insertChart(chart);
}

/**
 * 毎朝9時に updateSummaryDashboard を自動実行するトリガーを登録する。
 * GASエディタ上でこの関数を一度だけ手動実行してください。
 * 重複登録を防ぐため、既存の同名トリガーは削除してから登録します。
 */
function setDailyTrigger() {
  const FUNCTION_NAME = "updateSummaryDashboard";

  // 既存の同名トリガーを削除
  ScriptApp.getProjectTriggers().forEach(function (trigger) {
    if (trigger.getHandlerFunction() === FUNCTION_NAME) {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  // 毎朝9時のトリガーを新規登録
  ScriptApp.newTrigger(FUNCTION_NAME)
    .timeBased()
    .everyDays(1)
    .atHour(9)
    .create();

  Logger.log("トリガーを登録しました：毎朝9時に " + FUNCTION_NAME + " を実行します。");
}
