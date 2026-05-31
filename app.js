/**
 * 企业财富健康与传承缺口智能自测系统 - 核心逻辑文件
 */

// 1. 全局数据载体管理
const CONFIG = {
    pages: ['cover', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'info', 'report']
};

const state = {
    partner_id: "none",
    scores: { q1: null, q2: null, q3: null, q4: null, q5: null, q6: null },
    formData: { name: "", company: "", phone: "", email: "" },
    totalScore: 0,
    riskLevel: ""
};

// 2. 初始化流程：抓取 URL 内的推广渠道 partner_id
document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('partner_id')) {
        state.partner_id = params.get('partner_id');
        console.log("[Splendid] Successful channel access，Partner ID:", state.partner_id);
    }
    initEventListeners();
});

// 3. 核心多步视图切换路由
function navigateTo(pageId) {
    // 隐藏所有卡片
    CONFIG.pages.forEach(p => {
        const el = document.getElementById(`page-${p}`);
        if(el) el.classList.remove('active');
    });

    // 延迟激活防止DOM切换突兀，确保动效平滑
    setTimeout(() => {
        CONFIG.pages.forEach(p => {
            const el = document.getElementById(`page-${p}`);
            if(el) el.classList.add('hidden');
        });
        
        const targetPage = document.getElementById(`page-${pageId}`);
        if (targetPage) {
            targetPage.classList.remove('hidden');
            // 触发 CSS 淡入
            setTimeout(() => targetPage.classList.add('active'), 50);
        }
    }, 200);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 4. 绑定所有节点点击手势
function initEventListeners() {
    // 开始按钮
    document.getElementById('btn-start').addEventListener('click', () => navigateTo('q1'));

    // 每一题中的大按钮点击监听
    document.querySelectorAll('.quiz-options').forEach(zone => {
        const questionKey = zone.getAttribute('data-question');
        const cards = zone.querySelectorAll('.option-card');

        cards.forEach(card => {
            card.addEventListener('click', (event) => {
                const scoreValue = parseInt(card.getAttribute('data-score'), 10);
                state.scores[questionKey] = scoreValue;

                // 移除兄弟节点的选中态
                cards.forEach(c => c.classList.remove('selected'));
                // 标记当前高亮
                card.classList.add('selected');

                // 探测下一目标页
                const currentIndex = CONFIG.pages.indexOf(questionKey);
                const nextStepPage = CONFIG.pages[currentIndex + 1];

                // 自选反馈微延迟 300ms 自动滑入下一页
                setTimeout(() => {
                    navigateTo(nextStepPage);
                }, 300);
            });
        });
    });

    // 通用返回及下一步按钮控制
    document.querySelectorAll('.page-container').forEach(page => {
        const id = page.id.replace('page-', '');
        const index = CONFIG.pages.indexOf(id);

        const prevBtn = page.querySelector('.btn-prev');
        const nextBtn = page.querySelector('.btn-next');

        if (prevBtn && index > 0) {
            prevBtn.addEventListener('click', () => navigateTo(CONFIG.pages[index - 1]));
        }
        if (nextBtn && index < CONFIG.pages.length - 1) {
            nextBtn.addEventListener('click', () => {
                // 如果当前题目还未选择，给个柔和拦截提示
                if (state.scores[id] === null && id.startsWith('q')) {
                    alert('Please select an option first to continue the evaluation');
                    return;
                }
                navigateTo(CONFIG.pages[index + 1]);
            });
        }
    });

    // 修改按钮
    document.getElementById('btn-back-to-q6').addEventListener('click', () => navigateTo('q6'));

    // 信息收集表单拦截器
    document.getElementById('infoForm').addEventListener('submit', (e) => {
        e.preventDefault();
        state.formData.name = document.getElementById('username').value.trim();
        state.formData.company = document.getElementById('company').value.trim();
        state.formData.phone = document.getElementById('phone').value.trim();
        state.formData.email = document.getElementById('email').value.trim();

        calculateAndRenderReport();
    });

    // 重新测试
    document.getElementById('btn-reset').addEventListener('click', resetSystem);
}

// 5. 计分引擎与全量文本条件渲染
function calculateAndRenderReport() {
    state.totalScore = Object.values(state.scores).reduce((sum, current) => sum + (current || 0), 0);
    
    const badge = document.getElementById('risk-badge');
    let contentHtml = "";

    if (state.totalScore >= 35) {
        state.riskLevel = "high risk";
        badge.className = "px-3 py-0.5 rounded-full text-xs font-bold tracking-wider mt-1 bg-red-950 text-red-400 border border-red-800/50";
        badge.innerText = "High-risk (35-60 points)";

        contentHtml = `
            <div class="space-y-4">
                <div class="text-base font-bold text-red-400 flex items-center gap-2">
                    <span class="w-1.5 h-4 bg-red-500 rounded-full"></span>
                    The "naked" state of corporate and household wealth - Urgent need to build a security firewall!
                </div>
                <div class="bg-navy-800/40 border border-navy-700 p-4 rounded-xl space-y-2">
                    <span class="text-xs font-semibold text-gold block">diagnosis of the status quo</span>
                    <p class="text-xs text-gray-300 leading-relaxed">Your business assets are highly bound to your family wealth. In the current economic environment of Malaysia, any legal proceedings, debt claims or changes in partners that businesses face will spread like a fuse in an instant and devour your family assets. At the same time, there is a serious equity vacuum in your succession plan, which can easily lead to the paralysis of the enterprise due to sudden accidents.</p>
                </div>
                <div class="space-y-3">
                    <span class="text-xs font-semibold text-red-400 block">potential risk</span>
                    <div class="pl-3 border-l border-navy-700 space-y-2">
                        <p class="text-xs text-gray-400"><strong class="text-gray-200">Joint and several liquidation risk:</strong>If a company experiences a debt crisis, the assets you personally guarantee (including the property where your family members live) may be forcibly auctioned by the court.</p>
                        <p class="text-xs text-gray-400"><strong class="text-gray-200">Will Freeze Dilemma:</strong>If one relies solely on a regular will, the inheritance of assets in Malaysia faces a complex Probate process, during which assets can be frozen for months or even years, and during this period, enterprises may go bankrupt due to a broken capital chain.</p>
                    </div>
                </div>
                <div class="bg-gold/5 border border-gold/20 p-4 rounded-xl">
                    <span class="text-xs font-bold text-gold block mb-1">Splendid expert proposes:</span>
                    <p class="text-xs text-gray-300 leading-relaxed mb-2"><strong class="text-white">Urgently needed products: </strong>Splendid Onshore Business Trust</p>
                    <p class="text-xs text-gray-400 leading-relaxed"><strong class="text-white">Implementation actions: </strong>Immediately separate the core company's equity and specific real estate into the trust pocket to achieve the legal isolation of "ownership belonging to the trust and beneficial rights left to the family", and build an absolutely secure debt firewall.</p>
                </div>
            </div>`;
    } else if (state.totalScore >= 15) {
        state.riskLevel = "medium risk";
        badge.className = "px-3 py-0.5 rounded-full text-xs font-bold tracking-wider mt-1 bg-amber-950 text-amber-400 border border-amber-800/50";
        badge.innerText = "medium risk(15-34 points）";

        contentHtml = `
            <div class="space-y-4">
                <div class="text-base font-bold text-amber-400 flex items-center gap-2">
                    <span class="w-1.5 h-4 bg-amber-500 rounded-full"></span>
                    Insufficient defense - Lack of a systematic chain for wealth preservation and inheritance
                </div>
                <div class="bg-navy-800/40 border border-navy-700 p-4 rounded-xl space-y-2">
                    <span class="text-xs font-semibold text-gold block">diagnosis of the status quo</span>
                    <p class="text-xs text-gray-300 leading-relaxed">You have already developed a certain awareness of risk prevention (for instance, you might have made a will or carried out some basic asset divisions), but your defense system is fragmented. Although you can guard against minor daily risks, when it comes to long-term strategic threats such as "division of family property due to children's marital changes", "business shutdown caused by the second generation's unwillingness to take over", or "partners defecting", the existing mechanisms are completely unable to stop them.</p>
                </div>
                <div class="space-y-3">
                    <span class="text-xs font-semibold text-amber-400 block">potential risk</span>
                    <div class="pl-3 border-l border-navy-700 space-y-2">
                        <p class="text-xs text-gray-400"><strong class="text-gray-200">Wealth fades away in one generation: </strong>If children inherit a large amount of equity at one time, once the marriage breaks down, the spouse has the right to divide up to 50% of the family property.</p>
                        <p class="text-xs text-gray-400"><strong class="text-gray-200">Partnership deadlock: </strong>The lack of a sales agreement and trust linkage can lead to unexpected incidents among partners, which may introduce "outsider family members" into the board of directors, causing internal friction.</p>
                    </div>
                </div>
                <div class="bg-gold/5 border border-gold/20 p-4 rounded-xl">
                    <span class="text-xs font-bold text-gold block mb-1">Splendid expert proposes:</span>
                    <p class="text-xs text-gray-300 leading-relaxed mb-2"><strong class="text-white">Urgently needed products:</strong>Splendid Family Trust & Succession Planning</p>
                    <p class="text-xs text-gray-400 leading-relaxed"><strong class="text-white">Implementation actions:</strong>By setting customized terms such as "installment distribution of living expenses", "assessment of succession performance", and "automatic repurchase of partners' shares" in the trust deed, wealth and company management rights can be transferred in an orderly and long-term manner according to your will.</p>
                </div>
            </div>`;
    } else {
        state.riskLevel = "low risk";
        badge.className = "px-3 py-0.5 rounded-full text-xs font-bold tracking-wider mt-1 bg-emerald-950 text-emerald-400 border border-emerald-800/50";
        badge.innerText = "low risk(0-14 points)";

        contentHtml = `
            <div class="space-y-4">
                <div class="text-base font-bold text-emerald-400 flex items-center gap-2">
                    <span class="w-1.5 h-4 bg-emerald-500 rounded-full"></span>
                    A long-lasting business - You have built a solid moat of family wealth
                </div>
                <div class="bg-navy-800/40 border border-navy-700 p-4 rounded-xl space-y-2">
                    <span class="text-xs font-semibold text-gold block">diagnosis of the status quo</span>
                    <p class="text-xs text-gray-300 leading-relaxed">Congratulations! You have already carried out very comprehensive top-level design in terms of enterprise compliance, asset isolation and family succession. Your business has a solid legal defense line and your family wealth has been safely pocked in. The macro fluctuations in the Malaysian market and the micro risks of your business are unlikely to have an impact on your family.</p>
                </div>
                <div class="bg-gold/5 border border-gold/20 p-4 rounded-xl mt-4">
                    <span class="text-xs font-bold text-gold block mb-1">Future optimization suggestions:</span>
                    <p class="text-xs text-gray-300 leading-relaxed mb-2">If your enterprise has plans for overseas expansion, cross-border mergers and acquisitions or preparing for an IPO in the future, the traditional domestic structure may not be sufficient.</p>
                    <p class="text-xs text-gray-400 leading-relaxed"><strong class="text-white">Suggested product:</strong>Splendid Labuan Offshore Trust), further optimize global Tax Transparency and privacy protection for cross-border and multi-currency assets.</p>
                </div>
            </div>`;
    }

    // 文本上屏渲染
    document.getElementById('report-score').innerHTML = `${state.totalScore} <span class="text-sm font-normal text-gray-500">/ 60</span>`;
    document.getElementById('report-meta').innerText = `Tested enterprise:${state.formData.company} | VIP Customer:${state.formData.name}`;
    document.getElementById('report-content').innerHTML = contentHtml;

    // 输出最终规范格式的 JSON 回传对象
    const finalJSONReport = {
        partner_id: state.partner_id,
        name: state.formData.name,
        company: state.formData.company,
        phone: state.formData.phone,
        email: state.formData.email || "none",
        score: state.totalScore,
        risk_level: state.riskLevel
    };
    console.log("[Splendid Data Package]:", finalJSONReport);

    // 动态拼接专属邮件预约通路
    const subject = encodeURIComponent(`【Self-assessment appointment for wealth and health】${state.formData.company}-${state.formData.name}`);
    const body = encodeURIComponent(`Hello！\nI have completed the self-assessment of the intelligent gap in enterprise inheritance. The following is my data file:\n\n- customer name：${finalJSONReport.name}\n- Company Name：${finalJSONReport.company}\n- Contact Number：${finalJSONReport.phone}\n- Total evaluation score：${finalJSONReport.score} points\n- risk ranking：${finalJSONReport.risk_level}\n- Channel partner ID：${finalJSONReport.partner_id}\n\nLook forward to establishing in-depth communication with the experts of Splendid.`);
    
    document.getElementById('consult-btn').href = `mailto:advisor@splendidtrust.com?subject=${subject}&body=${body}`;

    navigateTo('report');
}

// 6. 重置自测机制
function resetSystem() {
    state.scores = { q1: null, q2: null, q3: null, q4: null, q5: null, q6: null };
    state.totalScore = 0;
    state.riskLevel = "";
    document.getElementById('infoForm').reset();
    document.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
    navigateTo('cover');
}