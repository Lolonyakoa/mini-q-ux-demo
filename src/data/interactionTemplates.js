export const interactionTemplates = {
  visual: {
    age: (value) => `レンズ加齢条件を ${value} 歳へ変更`,
    ambient: (value) => `環境光を ${value} に変更`,
    lux: (value) => `照度を ${value} lx に変更`,
    compare: (side) => `${side === "OK" ? "OK" : "NG"}側の視認サンプルを確認`,
  },
  cognitive: {
    menu: (label) => `メニュー「${label}」を選択`,
    task: (label) => `タスク「${label}」の処理を開始`,
    wrongTask: (label) => `優先度の低いタスク「${label}」を選択`,
  },
  recovery: {
    delete: (side) => `${side}ペインで削除を実行`,
    undo: "削除後に元に戻すを実行",
    retry: "失敗した送信を再試行",
    version: (id) => `版 ${id} を復元`,
  },
  workflow: {
    handoff: (owner) => `案件を ${owner} へ引き継ぎ`,
    dueDate: (value) => `期限を ${value} に更新`,
    estimate: "見積を送付",
    ownerCheck: "現在の待ち先を確認",
  },
  psychological: {
    validate: "意図的に入力エラーを発生",
    help: "サポート導線を開く",
    practice: "練習モードを切り替え",
  },
  performance: {
    latency: (value) => `待ち時間を ${value} に変更`,
    failure: (value) => `失敗率を ${value} に変更`,
    submit: (side) => `${side}ペインで送信を実行`,
    refresh: "案件一覧を更新",
  },
  learning: {
    step: (value) => `導入フローを ${value} へ進めた`,
    template: (value) => `導入テンプレート「${value}」を選択`,
    help: "その場ヘルプを開く",
  },
  notifications: {
    trigger: "通知バッチを発生",
    snooze: (id) => `通知 ${id} をスヌーズ`,
    open: (id) => `通知 ${id} から案件を開く`,
  },
  traceability: {
    search: (value) => `履歴を「${value}」で検索`,
    diff: (id) => `${id} の差分を確認`,
    reason: "変更理由を記録",
  },
};
