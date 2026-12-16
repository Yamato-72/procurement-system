// ============================================================
// YSナビ 共通設定（支払ナビ・在庫ナビ・品質ナビ・検品ナビ・製品ナビ・YSナビ・ダッシュボード共通）
//   シートIDやAN-KANのURLはここだけに書く。差し替えるときはこのファイルだけ直せばいい
//   URLに ?test を付けると【テスト】のシートを使う（全ページ共通のルール）
//   ※ GAS（gas/ フォルダ）はこのファイルを読めないので、そちらは各スクリプトの先頭に別に書いてある
// ============================================================
(function () {
  const IS_TEST = new URLSearchParams(location.search).has('test');
  const pick = (test, prod) => (IS_TEST ? test : prod);
  const ANKAN = 'https://an-kan-47228502594.asia-southeast1.run.app';
  const ANKAN_PATH = '/x7k9m3n8q2v5w1z4p6j9r8y3e2u7i5o1a9s8d6f3g7h2j4k8l3m9n6q2w5e8r1t7y4u2i9o6p3';
  window.YS = Object.freeze({
    IS_TEST,
    CLIENT_ID: '47228502594-hk66ecflb2s5iq02rim3o8j0j87d2p3c.apps.googleusercontent.com',
    SHEETS: Object.freeze({
      INV: pick('1VwfwgSgfCN3CsO-L2kwtfqggy5sW9eMIGW8bGczxcFE', '1-Sv1ci9aQ80d5U42lTa2_eWfDCpsp2HESIOpHkOaxQQ'), // 調達管理データ
      QLOG: pick('1GpIYAjtMUWNgQ3U-kmoC5ID2RRFRjWN9ZJdYwU42N_w', '1JdFUk07s9KsBskn3qfYu1pym4uY1xq2evS-5N4xRtXg'), // 品質イベントログ
      PRODUCT_MASTER: '1YnEJ5LEYBwZJ2zDYnjUpkpjnB2naHFVAtPdzcv81nvI', // 製品マスタ
      WARRANTY_LIST: '1LEovxeVDNIspy64VyoUn0l0tVYNrRc65_M17HmLEFpU', // 保証書リスト
      GENBA: '1SlQp1j4WKkud47UgVq2VJrWu_miEd-oJ3yhKokJaOyM', // YS製品ナビ 専用シート
      REF_SLIDES: '1svgByR6Q_4uDGW3Tu-BFCgReN19QwoTewelb7IZNkdE', // 検品の参考スライド
    }),
    // Googleログインの権限。全ナビで同じにしておくと、1回のログインを使い回せる
    SCOPES: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive.readonly',
    // ログインの共有（端末に保存。Googleの仕様で1時間で切れるので期限も一緒に持つ）
    saveToken(token, expiresInSec) {
      try {
        localStorage.setItem('googleAccessToken', token);
        localStorage.setItem('tokenExpiresAt', String(Date.now() + (expiresInSec || 3600) * 1000));
      } catch (e) {}
    },
    // 残りが5分以上ある保存済みのログインを返す（なければ null）
    loadToken() {
      try {
        const t = localStorage.getItem('googleAccessToken');
        const ex = parseInt(localStorage.getItem('tokenExpiresAt') || '0', 10);
        if (t && ex > Date.now() + 5 * 60 * 1000) return t;
      } catch (e) {}
      return null;
    },
    clearToken() {
      try { localStorage.removeItem('googleAccessToken'); localStorage.removeItem('tokenExpiresAt'); } catch (e) {}
    },
    // 担当者名簿（原本はAN-KANの「スタッフ管理」）。名前の配列を返す。読めないときは前回の名簿、それも無ければ null
    async loadStaffNames(token) {
      try {
        const r = await fetch(ANKAN + '/api/staff/directory', { headers: { Authorization: 'Bearer ' + token } });
        if (!r.ok) throw new Error('staff ' + r.status);
        const names = ((await r.json()).staff || []).map(x => x.name).filter(Boolean);
        if (names.length) { try { localStorage.setItem('ysStaffNames', JSON.stringify(names)); } catch (e) {} return names; }
      } catch (e) { console.warn('[名簿] AN-KANから読めませんでした', e); }
      try { const c = JSON.parse(localStorage.getItem('ysStaffNames') || 'null'); if (Array.isArray(c) && c.length) return c; } catch (e) {}
      return null;
    },
    staffAdminUrl: ANKAN + ANKAN_PATH + '/staff-admin', // 名簿を直す場所
    ANKAN, // AN-KANの住所（APIもここから）
    // 案件番号（AD-1681 など）から AN-KAN の案件ページを開くURL
    ankanProjectUrl: (num) => `${ANKAN}${ANKAN_PATH}/open?n=${encodeURIComponent(num)}`,
  });
})();
