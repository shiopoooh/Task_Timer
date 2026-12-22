const STORAGE_KEY = 'production_timer_data_v1';
      // 達成通知の設定（30分ごと）
const achievementMilestones = [
    {
        minutes: 30,
        message: '30分達成！',
        comment: 'よく頑張りました！まずは一歩前進です♪'
    },
    {
        minutes: 60,
        message: '1時間達成！',
        comment: 'すごい！集中力ばっちりですね！'
    },
    {
        minutes: 90,
        message: '90分達成！',
        comment: 'ここまで続けられてえらい！努力が積み重なっています♪'
    },
    {
        minutes: 120,
        message: '2時間達成！',
        comment: 'もう2時間も頑張ったの！？本当にすごい！'
    },
    {
        minutes: 150,
        message: '2時間30分達成！',
        comment: 'あと少しで3時間！ここまでの頑張りが素敵です！'
    },
    {
        minutes: 180,
        message: '3時間達成！',
        comment: '3時間達成おめでとう！今日のあなたは最強です！'
    },
    {
        minutes: 240,
        message: '4時間達成！',
        comment: '4時間も頑張れるなんてすごい！自分をたくさん褒めてあげてね♪'
    },
    {
        minutes: 300,
        message: '5時間達成！',
        comment: 'ここまで頑張ったあなたに拍手！本当にお疲れさま！'
    },
    {
        minutes: 360,
        message: '6時間達成！',
        comment: '祝・6時間達成！！素晴らしい努力です！今日は胸を張って休んでね♡'
    }
];

// 達成通知を表示
let achievementTimer;

function showAchievement(achievement) {
  let popup = document.getElementById('achievement-popup');

  if (!popup) {
    popup = document.createElement('div');
    popup.id = 'achievement-popup';
    popup.className = 'achievement-overlay';
    document.body.appendChild(popup);
  }

  popup.innerHTML = `
    <div class="achievement-card">
      <button class="achievement-close"
        onclick="closeAchievement()">×</button>

      <img src="images/img01.png" alt="お祝いイラスト">

      <h2>${achievement.message}</h2>
      <p>${achievement.comment}</p>

      <button class="achievement-button"
        onclick="closeAchievement()">ありがとう！</button>
    </div>
  `;

  popup.style.display = 'flex';

  // 10秒後に自動で閉じる
  clearTimeout(achievementTimer);
  achievementTimer = setTimeout(closeAchievement, 10000);
}

// 通知を閉じる
function closeAchievement() {
  clearTimeout(achievementTimer);

  const popup = document.getElementById('achievement-popup');

  if (popup) {
    popup.style.display = 'none';
  }
}

// 達成時間を確認
function checkAchievement(elapsedSec) {
    if (!state.activeTimer) return;

    if (!Array.isArray(state.activeTimer.notifiedMilestones)) {
        state.activeTimer.notifiedMilestones = [];
    }

    const reached = achievementMilestones.filter(item =>
        elapsedSec >= item.minutes * 60 &&
        !state.activeTimer.notifiedMilestones.includes(item.minutes)
    );

    if (reached.length === 0) return;

    reached.forEach(item => {
        state.activeTimer.notifiedMilestones.push(item.minutes);
    });

    saveData();

    showAchievement(reached[reached.length - 1]);
}

        // アプリケーションの状態
        let state = {
            categories: [],
            logs: [],
            activeTimer: null // { categoryId, startTime, temporaryNote }
        };

        let currentCategoryId = null; // 現在選択中のカテゴリID
        let isEditing = false;        // 編集モードフラグ
        let showManualInput = false;  // 手動入力フォームの開閉フラグ
        let editingLogKey = null; // 編集中の履歴（カテゴリID|日付）

        // 初期ロード
        window.onload = function() {
            loadData();
            if (state.categories.length > 0) {
                currentCategoryId = state.categories[0].id;
            }
            render();
            
            // 1秒ごとの定期更新（タイマーのリアルタイム描画用）
            setInterval(tick, 1000);
        };

        // データの読み込み
        function loadData() {
            const data = localStorage.getItem(STORAGE_KEY);
            if (data) {
                try {
                    state = JSON.parse(data);
                } catch (e) {
                    console.error("データ解析エラー", e);
                }
            } else {
                // 初回のみ：「お手本」カテゴリーとサンプルデータを初期配置
                initSampleData();
            }
        }

        // サンプルデータの初期化（「お手本」カテゴリのみ）
        function initSampleData() {
            state.categories = [
                { id: 'cat-otehon', name: 'お手本', color: '#8b5cf6' }
            ];
            // 1時間(3600秒) と 2時間(7200秒) が同じ日付で合算されるお手本データ
            state.logs = [
                { id: 'l1', categoryId: 'cat-otehon', date: '2026/06/11', duration: 3600, note: 'UI調整' },
                { id: 'l2', categoryId: 'cat-otehon', date: '2026/06/11', duration: 7200, note: 'シェーダー修正' }
            ];
            saveData();
        }

        // LocalStorageに保存
        function saveData() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        }

        // 秒数を「X時間Y分」の形式に変換
        function formatDuration(totalSeconds) {
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            return `${hours}時間${minutes}分`;
        }

        // 今日を表す文字列を取得 (YYYY/MM/DD)
        function getTodayString() {
            const d = new Date();
            return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
        }

        // 指定カテゴリの累計時間を計算（計測中の時間もリアルタイム加算）
        function getCategoryTotalDuration(categoryId) {
            let total = state.logs
                .filter(log => log.categoryId === categoryId)
                .reduce((sum, log) => sum + log.duration, 0);

            if (state.activeTimer && state.activeTimer.categoryId === categoryId) {
                total += Math.floor((Date.now() - state.activeTimer.startTime) / 1000);
            }
            return total;
        }

        // 同日合算ルールを適用した履歴リストの取得
        function getAggregatedLogs(categoryId) {
            const filtered = state.logs.filter(log => log.categoryId === categoryId);
            const groups = {};

            filtered.forEach(log => {
                if (!groups[log.date]) {
                    groups[log.date] = { duration: 0, notes: [] };
                }
                groups[log.date].duration += log.duration;
                if (log.note && log.note.trim() !== "") {
                    if (!groups[log.date].notes.includes(log.note.trim())) {
                        groups[log.date].notes.push(log.note.trim());
                    }
                }
            });

            // 日付の降順（新しい順）でソートして返却
            return Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(date => ({
                date,
                duration: groups[date].duration,
                notes: groups[date].notes.join('、')
            }));
        }

        // 🚀 スマホ用サイドバー開閉切り替え
        function toggleSidebar() {
            document.body.classList.toggle('sidebar-open');
        }

        // 画面全体の描画
        function render() {
            renderSidebar();
            renderMain();
        }

        // 左サイドバーの描画
        function renderSidebar() {
            const container = document.getElementById('category-list');
            container.innerHTML = '';

            state.categories.forEach(cat => {
                const isRunning = state.activeTimer && state.activeTimer.categoryId === cat.id;
                const totalSec = getCategoryTotalDuration(cat.id);
                
                const item = document.createElement('div');
                item.className = `category-item ${cat.id === currentCategoryId ? 'active' : ''}`;
                item.onclick = () => selectCategory(cat.id);

                item.innerHTML = `
                    <div class="category-info">
                        <span class="color-dot" style="background-color: ${cat.color}"></span>
                        <span class="category-name" title="${escapeHtml(cat.name)}">${escapeHtml(cat.name)}</span>
                        <span class="category-time">${formatDuration(totalSec)}</span>
                    </div>
                    <button class="quick-timer-btn" onclick="event.stopPropagation(); toggleTimer('${cat.id}')" title="${isRunning ? '停止' : '開始'}">
                        ${isRunning ? '■' : '▶'}
                    </button>
                `;
                container.appendChild(item);
            });
        }

        // 右メイン領域の描画
        function renderMain() {
            const container = document.getElementById('main');
            if (!currentCategoryId) {
                container.innerHTML = `
                    <div class="placeholder-message">
                        <h2>カテゴリが選択されていません</h2>
                        <p>左上のメニュー「☰」を開き、カテゴリを選択するか新しく作成してください。</p>
                    </div>
                `;
                return;
            }

            const cat = state.categories.find(c => c.id === currentCategoryId);
            if (!cat) {
                currentCategoryId = null;
                render();
                return;
            }

            const isRunning = state.activeTimer && state.activeTimer.categoryId === cat.id;
            const totalSec = getCategoryTotalDuration(cat.id);
            
            let elapsedSec = 0;
            if (isRunning) {
                elapsedSec = Math.floor((Date.now() - state.activeTimer.startTime) / 1000);
            }

            // ヘッダー部分（通常モード or 編集モード）
            let headerHtml = '';
            if (isEditing) {
                headerHtml = `
                    <div class="edit-form">
                        <input type="text" id="edit-name" value="${escapeHtml(cat.name)}">
                        <input type="color" id="edit-color" value="${cat.color}">
                        <button class="btn btn-success" onclick="saveCategoryEdit('${cat.id}')">保存</button>
                        <button class="btn btn-secondary" onclick="setEditMode(false)">キャンセル</button>
                    </div>
                `;
            } else {
                headerHtml = `
                    <div class="detail-title-area">
                        <span class="color-dot" style="width: 18px; height: 18px; background-color: ${cat.color}"></span>
                        <div>
                            <h2 class="detail-title">${escapeHtml(cat.name)}</h2>
                            <div class="detail-total">累計時間: ${formatDuration(totalSec)}</div>
                        </div>
                    </div>
                    <div style="display:flex; gap:8px;">
                        <button class="btn btn-secondary" onclick="setEditMode(true)">編集</button>
                        <button class="btn btn-danger" onclick="deleteCategory('${cat.id}')">削除</button>
                    </div>
                `;
            }

                        // 作業履歴の集計
            const historyData = getAggregatedLogs(cat.id);
            let historyHtml = '';
            if (historyData.length === 0) {
                historyHtml = `<p style="color:var(--text-muted); font-size:0.9rem;">作業履歴はまだありません。</p>`;
            } else {
                historyHtml = `<div class="history-list">`;
                historyData.forEach(h => {
                    if (editingLogKey === `${cat.id}|${h.date}`) {
                        // 編集フォーム
                        historyHtml += `
                            <div class="history-item">
                                <div class="manual-form-group">
                                    <label for="log-date">日付</label>
                                    <input type="date" id="log-date" value="${h.date.replace(/\//g, '-')}">
                                </div>
                                <div class="manual-form-group">
                                    <label for="log-minutes">作業時間（分数）</label>
                                    <input type="number" id="log-minutes" min="0" value="${Math.floor(h.duration / 60)}">
                                </div>
                                <div class="manual-form-group">
                                    <label for="log-note">作業メモ</label>
                                    <textarea id="log-note" style="height: 60px;">${escapeHtml(h.notes)}</textarea>
                                </div>
                                <div class="history-actions">
                                    <button class="btn btn-success" onclick="saveLogEdit('${cat.id}', '${h.date}')">保存</button>
                                    <button class="btn btn-secondary" onclick="cancelLogEdit()">キャンセル</button>
                                    <button class="btn btn-danger" onclick="deleteLog('${cat.id}', '${h.date}')">削除</button>
                                </div>
                            </div>
                        `;
                    } else {
                        // 通常の表示
                        historyHtml += `
                            <div class="history-item">
                                <div class="history-meta">
                                    <span class="history-date">${h.date}</span>
                                    <span class="history-duration">${formatDuration(h.duration)}</span>
                                </div>
                                <div class="history-notes">${escapeHtml(h.notes) || '（メモなし）'}</div>
                                <div class="history-actions">
                                    <button class="btn btn-secondary" onclick="startLogEdit('${cat.id}', '${h.date}')">編集</button>
                                </div>
                            </div>
                        `;
                    }
                });
                historyHtml += `</div>`;
            }

            // メモの復元用
            const currentMemoValue = isRunning ? (state.activeTimer.temporaryNote || '') : '';

            container.innerHTML = `
                <div class="detail-header">${headerHtml}</div>
                
                <div class="timer-card">
                    <div class="timer-status ${isRunning ? 'status-running' : 'status-stopped'}">
                        ${isRunning ? '● 計測中' : '■ 停止中'}
                    </div>
                    <div class="timer-display" id="main-timer-display">${formatDuration(elapsedSec)}</div>
                    <div class="timer-controls">
                        <button class="btn ${isRunning ? 'btn-danger' : 'btn-primary'}" onclick="toggleTimer('${cat.id}')">
                            ${isRunning ? 'タイマー停止' : 'タイマー開始'}
                        </button>
                    </div>
                </div>

                <div class="section-card">
                    <h3 class="section-title">本日のメモ</h3>
                    <textarea id="today-memo" placeholder="ここに本日の作業内容を記録します（例: UI調整、シェーダー修正）" oninput="syncMemo(this.value)">${escapeHtml(currentMemoValue)}</textarea>
                </div>

                <div class="section-card">
                    <button class="btn btn-secondary" onclick="toggleManualInput()">
                        ${showManualInput ? '✕ 手動入力を閉じる' : '＋ 手動で記録を追加'}
                    </button>
                    <div id="manual-input-area" style="display: ${showManualInput ? 'block' : 'none'}; margin-top: 16px; padding: 16px; background: #f8fafc; border: 1px solid var(--border-color); border-radius: 8px;">
                        <div class="manual-form-grid">
                            <div class="manual-form-group">
                                <label for="manual-date">日付</label>
                                <input type="date" id="manual-date" value="${getTodayString().replace(/\//g, '-')}">
                            </div>
                            <div class="manual-form-group">
                                <label for="manual-minutes">作業時間（分数）</label>
                                <input type="number" id="manual-minutes" placeholder="例: 15" min="1">
                            </div>
                        </div>
                        <div class="manual-form-group" style="margin-bottom: 16px;">
                            <label for="manual-note">作業メモ</label>
                            <textarea id="manual-note" placeholder="例: 先に作業していた15分、など" style="height: 60px;"></textarea>
                        </div>
                        <button class="btn btn-primary" onclick="addManualLog('${cat.id}')">記録を保存する</button>

                        
                    </div>
                </div>

                <div class="section-card">
                    <h3 class="section-title">作業履歴</h3>
                    ${historyHtml}
                </div>
            `;
        }

        // 1秒ごとの定期実行
              function tick() {
          if (!state.activeTimer) return;

          renderSidebar();

          if (currentCategoryId === state.activeTimer.categoryId) {
              const elapsedSec = Math.floor(
                  (Date.now() - state.activeTimer.startTime) / 1000
              );

              // ★ この1行を追加
              checkAchievement(elapsedSec);

              const timerDisplay = document.getElementById('main-timer-display');

              if (timerDisplay) {
                  timerDisplay.textContent = formatDuration(elapsedSec);
              }

              const cat = state.categories.find(
                  c => c.id === currentCategoryId
              );

              const totalSec = getCategoryTotalDuration(cat.id);
              const totalDisplay = document.querySelector('.detail-total');

              if (totalDisplay) {
                  totalDisplay.textContent =
                      `累計時間: ${formatDuration(totalSec)}`;
              }
          }
      }

        // カテゴリ切り替え
        function selectCategory(id) {
            if (currentCategoryId === id) return;
            currentCategoryId = id;
            isEditing = false;
            
            // 📱 スマホ環境を考慮し、カテゴリ選択後はメニューを自動で閉じる
            document.body.classList.remove('sidebar-open');
            render();
        }

        // カテゴリ追加
        function addCategory() {
            const nameInput = document.getElementById('new-cat-name');
            const colorInput = document.getElementById('new-cat-color');
            const name = nameInput.value.trim();
            const color = colorInput.value;

            if (!name) return;

            const newId = 'cat-' + Date.now();
            state.categories.push({ id: newId, name, color });
            nameInput.value = '';
            
            currentCategoryId = newId; 
            saveData();

            // 📱 追加完了後はメニューを自動で閉じる
            document.body.classList.remove('sidebar-open');
            render();
        }

        // カテゴリ削除
        function deleteCategory(id) {
            if (confirm('本当に削除しますか？\n(削除するとこのカテゴリのこれまでの作業履歴もすべて削除されます)')) {
                if (state.activeTimer && state.activeTimer.categoryId === id) {
                    state.activeTimer = null;
                }
                state.categories = state.categories.filter(c => c.id !== id);
                state.logs = state.logs.filter(l => l.categoryId !== id);
                
                if (currentCategoryId === id) {
                    currentCategoryId = state.categories.length > 0 ? state.categories[0].id : null;
                }
                isEditing = false;
                saveData();
                render();
            }
        }

        // 編集モード切り替え
        function setEditMode(mode) {
            isEditing = mode;
            renderMain();
        }

        // カテゴリ編集の保存
        function saveCategoryEdit(id) {
            const newName = document.getElementById('edit-name').value.trim();
            const newColor = document.getElementById('edit-color').value;

            if (!newName) return;

            const cat = state.categories.find(c => c.id === id);
            if (cat) {
                cat.name = newName;
                cat.color = newColor;
                saveData();
            }
            isEditing = false;
            render();
        }

        // タイマーの開始・停止制御
        function toggleTimer(id) {
            const now = Date.now();

            if (state.activeTimer && state.activeTimer.categoryId === id) {
                stopActiveTimer();
                render();
                return;
            }

            if (state.activeTimer && state.activeTimer.categoryId !== id) {
                stopActiveTimer();
            }

            state.activeTimer = {
                categoryId: id,
                startTime: now,
                temporaryNote: '',
                notifiedMilestones: []
            };
            
            const memoEl = document.getElementById('today-memo');
            if (memoEl && currentCategoryId === id) {
                state.activeTimer.temporaryNote = memoEl.value;
            }

            saveData();
            render();
        }

        // 稼働中のタイマーを停止してログにコミット
        function stopActiveTimer() {
            if (!state.activeTimer) return;

            const elapsedSec = Math.floor((Date.now() - state.activeTimer.startTime) / 1000);
            
            if (elapsedSec > 0) {
                state.logs.push({
                    id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
                    categoryId: state.activeTimer.categoryId,
                    date: getTodayString(),
                    duration: elapsedSec,
                    note: state.activeTimer.temporaryNote ? state.activeTimer.temporaryNote.trim() : ''
                });
            }

            if (currentCategoryId === state.activeTimer.categoryId) {
                const memoEl = document.getElementById('today-memo');
                if (memoEl) memoEl.value = '';
            }

            state.activeTimer = null;
            saveData();
        }

        // メモのリアルタイム同期バッファ
        function syncMemo(value) {
            if (state.activeTimer && state.activeTimer.categoryId === currentCategoryId) {
                state.activeTimer.temporaryNote = value;
                saveData(); 
            }
        }

        /* 手動記録追加のフォーム表示制御 */
        function toggleManualInput() {
            showManualInput = !showManualInput;
            renderMain();
        }

        /* 手動入力した作業記録をログに統合 */
        function addManualLog(categoryId) {
            const dateInput = document.getElementById('manual-date').value;
            const minutes = parseInt(document.getElementById('manual-minutes').value);
            const note = document.getElementById('manual-note').value;

            if (!dateInput || !minutes || minutes <= 0) {
                alert('日付と時間を正しく入力してください。');
                return;
            }

            // 既存のデータ構造と完全に同じ形で logs 配列に追加
            state.logs.push({
                id: 'log-manual-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
                categoryId: categoryId,
                date: dateInput.replace(/-/g, '/'), // 'YYYY-MM-DD' を既存の 'YYYY/MM/DD' 形式に変換
                duration: minutes * 60,            // 分数を秒数に変換して統合
                note: note ? note.trim() : ''
            });

            saveData();
            showManualInput = false; // 保存したらフォームを閉じる
            render(); // 画面全体を再描画して合算や累積値を反映
        }

        function startLogEdit(categoryId, date) {
            editingLogKey = `${categoryId}|${date}`;
            renderMain();
        }

        function cancelLogEdit() {
            editingLogKey = null;
            renderMain();
        }

        function saveLogEdit(categoryId, oldDate) {
            const newDate = document.getElementById('log-date').value.replace(/-/g, '/');
            const minutes = Number(document.getElementById('log-minutes').value);
            const note = document.getElementById('log-note').value.trim();

            const isTarget = log => log.categoryId === categoryId && log.date === oldDate;
            const oldDuration = state.logs.filter(isTarget).reduce((sum, log) => sum + log.duration, 0);

            // 分数を変えていなければ、秒の端数を残す
            const duration = minutes === Math.floor(oldDuration / 60) ? oldDuration : minutes * 60;

            if (!newDate || !Number.isInteger(minutes) || duration <= 0) {
                alert('日付と時間を正しく入力してください。');
                return;
            }

            // その日の記録を、編集後の1件にまとめる
            state.logs = state.logs.filter(log => !isTarget(log));
            state.logs.push({
                id: 'log-edit-' + Date.now(),
                categoryId,
                date: newDate,
                duration,
                note
            });

            editingLogKey = null;
            saveData();
            render();
        }

        function deleteLog(categoryId, date) {
            if (!confirm(`${date} の記録を削除しますか？`)) return;

            state.logs = state.logs.filter(
                log => !(log.categoryId === categoryId && log.date === date)
            );

            editingLogKey = null;
            saveData();
            render();
        }

        /* バックアップ機能 (JSONインポート / エクスポート) */
        function exportJSON() {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `prolog_backup_${getTodayString().replace(/\//g, '')}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        }

        function triggerImport() {
            document.getElementById('import-file').click();
        }

        function importJSON(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const importedState = JSON.parse(e.target.result);
                    if (importedState.categories && importedState.logs) {
                        if (confirm('データをインポートしますか？現行のデータは上書きされます。')) {
                            state = importedState;
                            state.activeTimer = null; 
                            saveData();
                            currentCategoryId = state.categories.length > 0 ? state.categories[0].id : null;
                            isEditing = false;
                            render();
                            alert('バックアップから正常に復元しました。');
                        }
                    } else {
                        alert('不正なJSON形式です。専用のバックアップを指定してください。');
                    }
                } catch (err) {
                    alert('ファイルの読み込みに失敗しました。');
                }
            };
            reader.readAsText(file);
            event.target.value = ''; 
        }

        // HTMLエスケープ（XSS対策）
        function escapeHtml(str) {
            if (!str) return '';
            return str.toString()
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#039;");
        }