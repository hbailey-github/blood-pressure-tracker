// 血圧記録アプリ - JavaScript

class BloodPressureApp {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('users')) || {};
        this.init();
    }

    init() {
        this.render();
        if (localStorage.getItem('currentUser')) {
            this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
            this.showDashboard();
        } else {
            this.showLogin();
        }
    }

    render() {
        const app = document.getElementById('app');
        app.innerHTML = `
            <div class="container">
                <h1>💓 血圧記録アプリ</h1>
                <div id="content"></div>
            </div>
        `;
    }

    showLogin() {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="tab-buttons">
                <button class="tab-btn active" onclick="app.showLoginTab()">ログイン</button>
                <button class="tab-btn" onclick="app.showRegisterTab()">新規登録</button>
            </div>
            <div id="login-form">
                <div class="form-group">
                    <label>ユーザー名</label>
                    <input type="text" id="login-username" placeholder="ユーザー名を入力">
                </div>
                <div class="form-group">
                    <label>パスワード</label>
                    <input type="password" id="login-password" placeholder="パスワードを入力">
                </div>
                <button class="btn-primary" onclick="app.login()">ログイン</button>
                <div id="login-message"></div>
            </div>
        `;
    }

    showRegisterTab() {
        const content = document.getElementById('content');
        content.innerHTML = `
            <div class="tab-buttons">
                <button class="tab-btn" onclick="app.showLoginTab()">ログイン</button>
                <button class="tab-btn active" onclick="app.showRegisterTab()">新規登録</button>
            </div>
            <div id="register-form">
                <div class="form-group">
                    <label>ユーザー名</label>
                    <input type="text" id="register-username" placeholder="ユーザー名を入力">
                </div>
                <div class="form-group">
                    <label>メールアドレス</label>
                    <input type="email" id="register-email" placeholder="メールアドレスを入力">
                </div>
                <div class="form-group">
                    <label>パスワード</label>
                    <input type="password" id="register-password" placeholder="パスワードを入力">
                </div>
                <div class="form-group">
                    <label>年齢グループ</label>
                    <select id="register-age">
                        <option value="">選択してください</option>
                        <option value="20s">20代</option>
                        <option value="30s">30代</option>
                        <option value="40s">40代</option>
                        <option value="50s">50代</option>
                        <option value="60s">60代</option>
                        <option value="70s">70代以上</option>
                    </select>
                </div>
                <button class="btn-primary" onclick="app.register()">登録</button>
                <div id="register-message"></div>
            </div>
        `;
    }

    showLoginTab() {
        this.showLogin();
    }

    register() {
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const ageGroup = document.getElementById('register-age').value;
        const message = document.getElementById('register-message');

        if (!username || !email || !password || !ageGroup) {
            message.innerHTML = '<div class="error">すべてのフィールドを入力してください</div>';
            return;
        }

        if (this.users[username]) {
            message.innerHTML = '<div class="error">このユーザー名は既に使用されています</div>';
            return;
        }

        // シンプルなハッシュ化（将来的には強力なハッシュ化に変更）
        const hashedPassword = btoa(password);

        this.users[username] = {
            email: email,
            password: hashedPassword,
            ageGroup: ageGroup,
            records: [],
            createdAt: new Date().toISOString()
        };

        localStorage.setItem('users', JSON.stringify(this.users));
        message.innerHTML = '<div class="success">登録成功！ログインしてください</div>';
        
        setTimeout(() => this.showLoginTab(), 2000);
    }

    login() {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        const message = document.getElementById('login-message');

        if (!username || !password) {
            message.innerHTML = '<div class="error">ユーザー名とパスワードを入力してください</div>';
            return;
        }

        if (!this.users[username]) {
            message.innerHTML = '<div class="error">ユーザーが見つかりません</div>';
            return;
        }

        const hashedPassword = btoa(password);
        if (this.users[username].password !== hashedPassword) {
            message.innerHTML = '<div class="error">パスワードが間違っています</div>';
            return;
        }

        this.currentUser = { username: username, ...this.users[username] };
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        message.innerHTML = '<div class="success">ログイン成功！</div>';
        
        setTimeout(() => this.showDashboard(), 1000);
    }

    showDashboard() {
        const content = document.getElementById('content');
        const recordDays = this.currentUser.records.length;
        const rank = this.calculateRank(recordDays);

        content.innerHTML = `
            <div>
                <h2 style="font-size: 22px; margin-bottom: 20px;">こんにちは、${this.currentUser.username}さん！</h2>
                
                <div class="tab-buttons">
                    <button class="tab-btn active" onclick="app.showRecordTab()">記録する</button>
                    <button class="tab-btn" onclick="app.showRankingTab()">ランキング</button>
                    <button class="tab-btn" onclick="app.showHistoryTab()">履歴</button>
                </div>

                <div id="record-tab" style="display: block;">
                    <div style="text-align: center; padding: 20px; background: #f5f5f5; border-radius: 8px; margin-bottom: 20px;">
                        <p style="font-size: 14px; color: #666;">現在のランク</p>
                        <p style="font-size: 24px; font-weight: bold;">${rank.medal} ${rank.name}</p>
                        <p style="font-size: 14px; color: #666;">記録日数: ${recordDays}日 / 365日</p>
                    </div>

                    <div class="form-group">
                        <label>最高血圧（収縮期）</label>
                        <input type="number" id="systolic" placeholder="例：120" min="0" max="300">
                    </div>
                    <div class="form-group">
                        <label>最低血圧（拡張期）</label>
                        <input type="number" id="diastolic" placeholder="例：80" min="0" max="200">
                    </div>
                    <button class="btn-primary" onclick="app.recordBloodPressure()">記録する</button>
                    <div id="record-message"></div>
                </div>

                <div id="ranking-tab" style="display: none;">
                    <h3 style="margin-bottom: 15px;">🏆 健康ランキング</h3>
                    <div id="ranking-content"></div>
                </div>

                <div id="history-tab" style="display: none;">
                    <h3 style="margin-bottom: 15px;">📋 記録履歴</h3>
                    <div id="history-content"></div>
                </div>

                <button class="btn-logout" onclick="app.logout()">ログアウト</button>
            </div>
        `;
    }

    showRecordTab() {
        document.getElementById('record-tab').style.display = 'block';
        document.getElementById('ranking-tab').style.display = 'none';
        document.getElementById('history-tab').style.display = 'none';
        document.querySelectorAll('.tab-btn').forEach((btn, i) => {
            btn.classList.toggle('active', i === 0);
        });
    }

    showRankingTab() {
        document.getElementById('record-tab').style.display = 'none';
        document.getElementById('ranking-tab').style.display = 'block';
        document.getElementById('history-tab').style.display = 'none';
        document.querySelectorAll('.tab-btn').forEach((btn, i) => {
            btn.classList.toggle('active', i === 1);
        });

        const ranking = this.calculateRanking();
        let html = '<div class="ranking-list">';
        ranking.forEach((user, index) => {
            const medal = ['🥇', '🥈', '🥉'][index] || '📊';
            html += `
                <div class="ranking-item">
                    <div>
                        <span class="ranking-medal">${medal}</span>
                        <span class="ranking-name">${user.username}</span>
                    </div>
                    <div class="ranking-days">${user.recordDays}日</div>
                </div>
            `;
        });
        html += '</div>';
        document.getElementById('ranking-content').innerHTML = html;
    }

    showHistoryTab() {
        document.getElementById('record-tab').style.display = 'none';
        document.getElementById('ranking-tab').style.display = 'none';
        document.getElementById('history-tab').style.display = 'block';
        document.querySelectorAll('.tab-btn').forEach((btn, i) => {
            btn.classList.toggle('active', i === 2);
        });

        const records = this.currentUser.records.slice(-30).reverse();
        if (records.length === 0) {
            document.getElementById('history-content').innerHTML = '<p style="text-align: center; color: #999;">記録がまだありません</p>';
            return;
        }

        let html = '<div>';
        records.forEach(record => {
            const status = this.getBloodPressureStatus(record.systolic, record.diastolic);
            html += `
                <div class="history-item">
                    <div>
                        <div class="history-date">${new Date(record.date).toLocaleDateString('ja-JP')}</div>
                        <div class="history-values">最高: ${record.systolic} / 最低: ${record.diastolic} mmHg</div>
                        <div style="font-size: 12px; color: ${status.color}; margin-top: 5px;">${status.label}</div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        document.getElementById('history-content').innerHTML = html;
    }

    recordBloodPressure() {
        const systolic = parseInt(document.getElementById('systolic').value);
        const diastolic = parseInt(document.getElementById('diastolic').value);
        const message = document.getElementById('record-message');

        if (!systolic || !diastolic) {
            message.innerHTML = '<div class="error">血圧値を入力してください</div>';
            return;
        }

        const status = this.getBloodPressureStatus(systolic, diastolic);

        this.currentUser.records.push({
            systolic: systolic,
            diastolic: diastolic,
            date: new Date().toISOString(),
            status: status.label
        });

        this.users[this.currentUser.username] = this.currentUser;
        localStorage.setItem('users', JSON.stringify(this.users));
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

        message.innerHTML = `
            <div class="status ${status.className}">
                ${status.icon} ${status.label}
            </div>
            <div class="success">記録完了！</div>
        `;

        document.getElementById('systolic').value = '';
        document.getElementById('diastolic').value = '';

        setTimeout(() => this.showDashboard(), 2000);
    }

    getBloodPressureStatus(systolic, diastolic) {
        if (systolic < 90 || diastolic < 60) {
            return {
                label: '低い（異常）',
                className: 'blue',
                color: '#1565c0',
                icon: '🔵'
            };
        } else if (systolic < 120 && diastolic < 80) {
            return {
                label: '正常',
                className: 'green',
                color: '#2e7d32',
                icon: '🟢'
            };
        } else if (systolic < 140 || diastolic < 90) {
            return {
                label: '高い（要注意）',
                className: 'orange',
                color: '#e65100',
                icon: '🟠'
            };
        } else {
            return {
                label: '危険（高血圧）',
                className: 'red',
                color: '#c62828',
                icon: '🔴'
            };
        }
    }

    calculateRank(days) {
        if (days >= 30) return { name: 'Gold', medal: '🥇' };
        if (days >= 14) return { name: 'Silver', medal: '🥈' };
        if (days >= 7) return { name: 'Bronze', medal: '🥉' };
        return { name: 'Beginner', medal: '📊' };
    }

    calculateRanking() {
        const ranking = [];
        for (const [username, user] of Object.entries(this.users)) {
            ranking.push({
                username: username,
                recordDays: user.records.length
            });
        }
        ranking.sort((a, b) => b.recordDays - a.recordDays);
        return ranking.slice(0, 10);
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.init();
    }
}

const app = new BloodPressureApp();
