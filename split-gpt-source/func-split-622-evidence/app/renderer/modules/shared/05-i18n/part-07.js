/* split-deep2: modules/shared/05-i18n.js 第1731-2526行 (part 7/8), 须按 loader 顺序加载, 函数体逐字未改 */
I18N_EXTRA.forEach(function(r){if(!I18N_MAP.en[r[0]]){
 I18N_MAP.en[r[0]]=r[1];I18N_MAP.ja[r[0]]=r[2];I18N_MAP.ko[r[0]]=r[3]}});
/* r9 登录键盘后补译：碎片词典（全模块爬残留高频） */
var I18N_EXTRA2=[["此续费", "to renew", "更新する", "연장하기"], ["图标", "Icon", "アイコン", "아이콘"], ["组件", "Component", "コンポーネント", "컴포넌트"], ["大图", "Large image", "大画像", "큰 이미지"], ["审计表", "Audit report", "監査表", "감사표"], ["申购单", "Purchase requisition", "購入申請書", "구매 신청서"], ["按钮", "Button", "ボタン", "버튼"], ["报销", "Reimbursement", "経費精算", "비용 청구"], ["我唤醒", "to wake me", "私を起こす", "깨우기"], ["点我唤醒", "Tap to wake me", "タップして起こす", "눌러서 깨우기"], ["点我问问题", "Tap to ask", "タップして質問", "눌러서 질문"], ["结算", "Settlement", "精算", "정산"], ["注册", "Register", "登録", "등록"], ["留空用", "Leave blank to use", "空欄で使用", "비우면 사용"], ["抽盘", "Spot check", "抜き取り棚卸", "표본 실사"], ["损益表", "Profit & loss", "損益計算書", "손익계산서"], ["弹窗", "Popup", "ポップアップ", "팝업"], ["我的", "My", "私の", "내"], ["导航", "Navigation", "ナビゲーション", "내비게이션"], ["快捷", "Shortcut", "ショートカット", "바로가기"], ["链接", "Link", "リンク", "링크"], ["权重", "Weight", "重み", "가중치"], ["有效天", "valid days", "有効日数", "유효 일수"], ["月度", "Monthly", "月次", "월간"], ["一次性筷子", "Disposable chopsticks", "割り箸", "일회용 젓가락"], ["申购", "Requisition", "購入申請", "구매 신청"], ["薄荷", "Mint", "ミント", "민트"], ["描边", "Stroke", "縁取り", "외곽선"], ["中心", "Center", "センター", "센터"], ["高级", "Advanced", "高度", "고급"], ["玻璃", "Glass", "ガラス", "유리"], ["变动表", "Change report", "変動表", "변동표"], ["外销", "External sales", "外販", "외부 판매"], ["一览", "Overview", "一覧", "일람"], ["报销单", "Expense claim", "経費申請書", "비용 청구서"], ["装修", "Decoration", "装飾", "꾸미기"], ["云中继", "Cloud relay", "クラウド中継", "클라우드 릴레이"], ["暖橙食欲", "Warm orange", "暖かいオレンジ", "따뜻한 오렌지"], ["雾蓝", "Mist blue", "ミストブルー", "미스트 블루"], ["川味红金", "Sichuan red-gold", "四川レッドゴールド", "사천 레드골드"], ["点击去向", "Click target", "クリック先", "클릭 대상"], ["中转页", "Landing page", "中継ページ", "중간 페이지"], ["会计期核算", "Accounting period", "会計期間精算", "회계 기간 정산"], ["干辣椒", "Dried chili", "乾燥唐辛子", "건고추"], ["青椒", "Green pepper", "ピーマン", "청피망"], ["花椒", "Sichuan pepper", "花椒", "화자오"], ["普通", "Regular", "通常", "일반"], ["银卡", "Silver card", "シルバーカード", "실버 카드"], ["金卡", "Gold card", "ゴールドカード", "골드 카드"], ["钻石", "Diamond", "ダイヤモンド", "다이아몬드"], ["宣传", "Promotion", "宣伝", "홍보"], ["总店", "Main store", "本店", "본점"], ["页面", "Page", "ページ", "페이지"], ["卡片", "Card", "カード", "카드"], ["全局", "Global", "全体", "전체"], ["功能", "Feature", "機能", "기능"], ["左图", "Left image", "左画像", "왼쪽 이미지"], ["底部导航", "Bottom navigation", "下部ナビ", "하단 내비"], ["扁平", "Flat", "フラット", "플랫"], ["翻页", "Page turn", "ページめくり", "페이지 넘기기"], ["弹窗广告", "Popup ad", "ポップアップ広告", "팝업 광고"], ["悬浮动按钮", "Floating button", "フローティングボタン", "플로팅 버튼"], ["悬浮按钮", "Floating button", "フローティングボタン", "플로팅 버튼"], ["右边", "Right", "右側", "오른쪽"], ["左边", "Left", "左側", "왼쪽"], ["宣纸水墨", "Rice-paper ink", "宣紙水墨", "선지 수묵"], ["贴桌面", "Add to desktop", "デスクトップに追加", "바탕화면에 추가"], ["标准台", "Standard table", "標準卓", "표준 테이블"], ["立台", "Standing table", "立ち卓", "스탠딩 테이블"], ["大台", "Large table", "大卓", "큰 테이블"], ["类别", "Category", "カテゴリ", "카테고리"], ["食用油", "Cooking oil", "食用油", "식용유"], ["厅面", "Dining hall", "ホール", "홀"], ["第三方", "Third party", "第三者", "제3자"], ["单表", "Single report", "単表", "단일 표"], ["配菜表", "Side-dish list", "付け合わせ表", "곁들임 표"], ["税额", "Tax amount", "税額", "세액"], ["手续费", "Handling fee", "手数料", "수수료"], ["工作台", "Workbench", "ワークベンチ", "작업대"], ["草鱼", "Grass carp", "ソウギョ", "초어"], ["五花肉", "Pork belly", "豚バラ", "삼겹살"], ["豆腐", "Tofu", "豆腐", "두부"], ["鸡腿", "Chicken leg", "鶏もも", "닭다리"], ["酸菜", "Pickled cabbage", "酸菜", "쏸차이"], ["招投标", "Bidding", "入札", "입찰"], ["合同", "Contract", "契約", "계약"], ["报价", "Quote", "見積", "견적"], ["分拣", "Sorting", "仕分け", "분류"], ["账务", "Accounting", "会計", "회계"], ["资产一览表", "Asset overview", "資産一覧表", "자산 일람표"], ["收料", "Receiving", "受入", "입고 검수"], ["供货", "Supply", "供給", "공급"], ["供货类别", "Supply category", "供給カテゴリ", "공급 카테고리"], ["重点", "Key", "重点", "중점"], ["收发存", "In/out/stock", "入出庫在庫", "입출고 재고"], ["警戒表", "Alert report", "警戒表", "경계표"], ["上下限警戒表", "Min/max alert report", "上下限警戒表", "상하한 경계표"], ["采销比", "Purchase-sales ratio", "仕入販売比", "구매판매비"], ["理论", "Theoretical", "理論", "이론"], ["校验表", "Check report", "検証表", "검증표"], ["区间", "Range", "区間", "구간"], ["连锁", "Chain", "チェーン", "체인"], ["猪里脊", "Pork tenderloin", "豚ヒレ", "돼지 안심"], ["虾仁", "Shrimp", "むきエビ", "새우살"], ["生姜", "Ginger", "生姜", "생강"], ["大蒜", "Garlic", "にんにく", "마늘"], ["餐巾纸", "Napkin", "ナプキン", "냅킨"], ["洗洁精", "Dish soap", "食器用洗剤", "주방세제"], ["大葱", "Scallion", "長ねぎ", "대파"], ["鸡蛋", "Egg", "卵", "계란"], ["土豆", "Potato", "じゃがいも", "감자"], ["洋葱", "Onion", "玉ねぎ", "양파"], ["豆瓣酱", "Doubanjiang", "豆板醤", "두반장"], ["酱油", "Soy sauce", "醤油", "간장"], ["面粉", "Flour", "小麦粉", "밀가루"], ["面条", "Noodles", "麺", "면"], ["冰粉粉", "Bingfen powder", "冰粉粉", "빙펀 가루"], ["深色", "Dark", "ダーク", "어두운"], ["形状", "Shape", "形状", "모양"], ["居中", "Centered", "中央", "가운데"], ["米饭", "Rice", "ご飯", "밥"], ["示例", "Example", "例", "예시"], ["一级", "Level 1", "1級", "1급"], ["二级", "Level 2", "2級", "2급"], ["三级", "Level 3", "3級", "3급"], ["拖动", "Drag", "ドラッグ", "드래그"], ["商家", "Merchant", "加盟店", "가맹점"], ["圆体", "Rounded font", "丸ゴシック", "둥근 글꼴"], ["宋体", "Songti", "宋体", "송체"], ["加粗", "Bold", "太字", "굵게"], ["选中", "Selected", "選択", "선택"], ["宽度", "Width", "幅", "너비"], ["开头", "Start", "先頭", "시작"], ["冰粉", "Bingfen", "冰粉", "빙펀"], ["每次", "Each time", "毎回", "매번"], ["中的", "in", "の中の", "중의"], ["所属", "Belongs to", "所属", "소속"], ["不动", "Fixed", "固定", "고정"], ["自己", "Own", "自分", "본인"], ["得券", "Get coupon", "クーポン獲得", "쿠폰 획득"], ["周六", "Saturday", "土曜日", "토요일"], ["休息中", "On break", "休憩中", "휴식 중"], ["小助手", "Assistant", "アシスタント", "도우미"], ["极简", "Minimal", "ミニマル", "미니멀"], ["主色", "Primary color", "メインカラー", "주 색상"], ["黑体", "Heiti", "ゴシック体", "고딕체"], ["呼吸", "Breathing", "呼吸", "호흡"], ["参数", "Parameter", "パラメータ", "파라미터"], ["参加", "Join", "参加", "참여"], ["组织管控", "Organization control", "組織管理", "조직 관리"], ["下发中心", "Distribution center", "配信センター", "배포 센터"], ["巡检", "Inspection", "巡回点検", "순회 점검"], ["资金结算", "Fund settlement", "資金精算", "자금 정산"], ["整套", "Full set", "フルセット", "풀세트"], ["大图菜卡", "Large dish card", "大画像料理カード", "큰 이미지 메뉴 카드"], ["双享卡", "Dual card", "デュアルカード", "듀얼 카드"], ["优先", "Priority", "優先", "우선"], ["快取", "Quick pickup", "クイック受取", "빠른 수령"], ["极简双档", "Minimal dual", "ミニマル二段", "미니멀 2단"], ["紧凑", "Compact", "コンパクト", "컴팩트"], ["双宴", "Dual banquet", "ダブル宴会", "듀얼 연회"], ["大卡", "Large card", "大カード", "큰 카드"], ["双拼", "Dual combo", "二種盛り", "듀얼 콤보"], ["双档", "Dual tier", "二段", "2단"], ["杂志", "Magazine", "マガジン", "매거진"], ["排版", "Layout", "レイアウト", "레이아웃"], ["双场", "Dual session", "二部制", "2부제"], ["深色菜卡", "Dark dish card", "ダーク料理カード", "어두운 메뉴 카드"], ["奶油", "Cream", "クリーム", "크림"], ["双列网格", "Two-column grid", "2列グリッド", "2열 그리드"], ["大卡片", "Large card", "大カード", "큰 카드"], ["全域", "All areas", "全域", "전 영역"], ["卡片色", "Card color", "カード色", "카드 색상"], ["按钮色", "Button color", "ボタン色", "버튼 색상"], ["点缀色", "Accent color", "アクセント色", "포인트 색상"], ["实心", "Solid", "実心", "솔리드"], ["浅色", "Light", "ライト", "밝은"], ["衬线", "Serif", "セリフ", "세리프"], ["特粗", "Extra bold", "極太", "아주 굵게"], ["悬浮", "Floating", "フローティング", "플로팅"], ["顶部线", "Top line", "トップライン", "상단 라인"], ["飘雪", "Snowfall", "雪", "눈"], ["花瓣", "Petals", "花びら", "꽃잎"], ["星光", "Starlight", "星明かり", "별빛"], ["气泡", "Bubbles", "泡", "거품"], ["彩带", "Ribbons", "リボン", "리본"], ["滑动", "Slide", "スライド", "슬라이드"], ["淡入", "Fade in", "フェードイン", "페이드인"], ["翻书", "Book flip", "本めくり", "책 넘기기"], ["缩放", "Zoom", "ズーム", "확대축소"], ["翻页速度", "Page speed", "ページ速度", "페이지 속도"], ["弹窗宽度", "Popup width", "ポップアップ幅", "팝업 너비"], ["弹出频率", "Popup frequency", "表示頻度", "팝업 빈도"], ["只弹一次", "Show once", "1回だけ表示", "한 번만 표시"], ["一次", "Once", "1回", "한 번"], ["弹出", "Popup", "表示", "팝업"], ["角标", "Badge", "バッジ", "배지"], ["旁边", "Beside", "横", "옆"], ["距底部", "From bottom", "下から", "하단에서"], ["上下", "Up/down", "上下", "위아래"], ["无限", "Unlimited", "無制限", "무제한"], ["二级页", "Subpage", "サブページ", "하위 페이지"], ["子页", "Subpage", "サブページ", "하위 페이지"], ["版式", "Layout", "レイアウト", "레이아웃"], ["改完", "After editing", "編集後", "수정 후"], ["即时", "Instant", "即時", "즉시"], ["右侧", "Right side", "右側", "오른쪽"], ["拖角缩放", "Drag corner to resize", "角をドラッグしてリサイズ", "모서리 드래그 크기 조절"], ["直角", "Square corner", "直角", "직각"], ["不跳转", "No jump", "ジャンプなし", "이동 없음"], ["待完善", "To be completed", "未完成", "미완성"], ["才能扫", "to scan", "スキャン可能", "스캔 가능"], ["到云中继", "to cloud relay", "クラウド中継へ", "클라우드 릴레이로"], ["单独贴码", "Separate code sticker", "個別コード貼付", "별도 코드 부착"], ["扫桌上", "Scan on table", "卓上をスキャン", "테이블 스캔"], ["订阅", "Subscribe", "購読", "구독"], ["色系装修", "Color scheme", "カラースキーム", "색상 테마"], ["事件中心", "Event center", "イベントセンター", "이벤트 센터"], ["分享", "Share", "共有", "공유"], ["底部", "Bottom", "下部", "하단"], ["图文页面", "Image-text page", "画像テキストページ", "이미지 텍스트 페이지"], ["用量", "Usage", "使用量", "사용량"], ["介绍", "Introduction", "紹介", "소개"], ["点食成金小程序", "Dianshi Chengjin mini program", "点食成金ミニプログラム", "점식성금 미니프로그램"], ["公众号菜单", "Official account menu", "公式アカウントメニュー", "공식 계정 메뉴"], ["桌码扫码", "Table code scan", "卓コードスキャン", "테이블 코드 스캔"], ["分享链接", "Share link", "共有リンク", "공유 링크"], ["居底", "Bottom aligned", "下揃え", "하단 정렬"], ["黑金中转", "Black-gold landing", "ブラックゴールド中継", "블랙골드 중간"], ["招牌大图", "Signature large image", "看板大画像", "대표 큰 이미지"], ["简约白", "Simple white", "シンプルホワイト", "심플 화이트"], ["显示", "Show", "表示", "표시"], ["不显示", "Hide", "非表示", "숨기기"], ["事件按钮", "Event button", "イベントボタン", "이벤트 버튼"], ["主事件", "Main event", "メインイベント", "주 이벤트"], ["次事件", "Sub event", "サブイベント", "부 이벤트"], ["选填", "Optional", "任意", "선택 입력"], ["福利", "Benefits", "特典", "혜택"], ["粘贴别的", "Paste another", "他を貼付", "다른 것 붙여넣기"], ["版式配色", "Layout & colors", "レイアウトと配色", "레이아웃과 색상"], ["用商家自己的", "Use merchant's own", "加盟店自身のものを使用", "가맹점 자체 사용"], ["直链或", "Direct link or", "直リンクまたは", "직접 링크 또는"], ["页链接", "Page link", "ページリンク", "페이지 링크"], ["机器人", "Robot", "ロボット", "로봇"], ["固定", "Fixed", "固定", "고정"], ["凉菜", "Cold dish", "冷菜", "냉채"], ["正常", "Normal", "正常", "정상"], ["酸梅汤", "Sour plum drink", "酸梅湯", "쏸메이탕"], ["照常", "As usual", "通常通り", "평소대로"], ["招牌菜", "Signature dish", "看板料理", "대표 메뉴"], ["热菜", "Hot dish", "熱菜", "온채"], ["素菜", "Vegetarian", "野菜料理", "채식 메뉴"], ["汤类", "Soups", "スープ", "탕류"], ["主食", "Staples", "主食", "주식"], ["甜品饮品", "Desserts & drinks", "デザート・ドリンク", "디저트·음료"], ["套餐", "Set meal", "セット", "세트"], ["会计期", "Accounting period", "会計期間", "회계 기간"], ["牛肉", "Beef", "牛肉", "소고기"], ["啤酒", "Beer", "ビール", "맥주"], ["打包盒", "Takeaway box", "持ち帰り容器", "포장 용기"], ["晚班", "Evening shift", "夜勤", "저녁 근무"], ["服务", "Service", "サービス", "서비스"], ["双人套餐", "Set for two", "2人セット", "2인 세트"], ["随机", "Random", "ランダム", "랜덤"], ["碰一下", "Tap", "タップ", "터치"], ["智能门锁", "Smart lock", "スマートロック", "스마트 도어록"], ["温湿度传感器", "Temp/humidity sensor", "温湿度センサー", "온습도 센서"], ["手输", "Manual entry", "手入力", "수동 입력"], ["交换机", "Switch", "スイッチ", "스위치"], ["带宽", "Bandwidth", "帯域幅", "대역폭"], ["美团", "Meituan", "Meituan", "메이투안"], ["抖音", "Douyin", "Douyin", "도우인"], ["拉新", "New customer acquisition", "新規獲得", "신규 유치"], ["节日", "Festival", "祝日", "명절"], ["瓜果", "Melons & fruit", "果物", "과일"], ["碳酸", "Carbonated", "炭酸", "탄산"], ["留空", "Leave blank", "空欄", "비워두기"], ["点我", "Tap me", "タップ", "눌러주세요"], ["我问", "Ask me", "質問", "질문"], ["唤醒", "Wake", "起こす", "깨우기"], ["分析表", "Analysis report", "分析表", "분석표"], ["汇总表", "Summary report", "集計表", "요약표"], ["明细表", "Detail report", "明細表", "명세표"], ["统计表", "Statistics report", "統計表", "통계표"], ["报表", "Report", "レポート", "리포트"], ["总部", "Headquarters", "本部", "본사"], ["连锁总部", "Chain headquarters", "チェーン本部", "체인 본사"], ["财务部", "Finance dept", "財務部", "재무부"], ["供应链部", "Supply chain dept", "サプライチェーン部", "공급망부"], ["按职位", "By position", "役職別", "직책별"], ["新会员券", "New member coupon", "新規会員クーポン", "신규 회원 쿠폰"], ["库存流程图", "Inventory flowchart", "在庫フロー図", "재고 흐름도"], ["流程图", "Flowchart", "フロー図", "흐름도"], ["堂食审计表", "Dine-in audit report", "店内監査表", "매장 감사표"], ["月度分析表", "Monthly analysis report", "月次分析表", "월간 분석표"], ["营业分析表", "Sales analysis report", "営業分析表", "영업 분석표"], ["日营业", "Daily sales", "日次営業", "일일 영업"], ["查会员", "Member lookup", "会員検索", "회원 조회"], ["会员储值", "Member top-up", "会員チャージ", "회원 충전"], ["储值结算", "Top-up settlement", "チャージ精算", "충전 정산"], ["查卡券", "Card/coupon lookup", "カード・クーポン検索", "카드/쿠폰 조회"], ["现在云同步", "Cloud sync now", "今すぐクラウド同期", "지금 클라우드 동기화"], ["云同步", "Cloud sync", "クラウド同期", "클라우드 동기화"], ["先付款后下单", "Pay before ordering", "先払い後注文", "선결제 후 주문"], ["黑金高级", "Black-gold premium", "ブラックゴールド高級", "블랙골드 프리미엄"], ["按钮文字", "Button text", "ボタンテキスト", "버튼 텍스트"], ["组件样式", "Component style", "コンポーネントスタイル", "컴포넌트 스타일"], ["大图轮播", "Large carousel", "大画像カルーセル", "큰 이미지 캐러셀"], ["快捷入口", "Quick entry", "クイック入口", "빠른 입구"], ["登录注册", "Login/Register", "ログイン/登録", "로그인/가입"], ["取消单", "Cancel order", "注文取消", "주문 취소"], ["功能开关", "Feature switch", "機能スイッチ", "기능 스위치"]];
I18N_EXTRA2.forEach(function(r){if(!I18N_MAP.en[r[0]]){
 I18N_MAP.en[r[0]]=r[1];I18N_MAP.ja[r[0]]=r[2];I18N_MAP.ko[r[0]]=r[3]}});
var I18N_EXTRA3=[["点击", "Click", "クリック", "클릭"], ["并台", "Merge tables", "卓結合", "테이블 합치기"], ["拆台", "Split table", "卓分割", "테이블 나누기"], ["联台", "Link tables", "卓連結", "테이블 연결"], ["清台", "Clear table", "卓クリア", "테이블 정리"], ["锁台", "Lock table", "卓ロック", "테이블 잠금"], ["每日", "Daily", "毎日", "매일"], ["每月", "Monthly", "毎月", "매월"], ["每年", "Yearly", "毎年", "매년"], ["奖励", "Reward", "報酬", "보상"], ["奖品", "Prize", "賞品", "상품"], ["抽奖", "Lottery", "抽選", "추첨"], ["屏幕", "Screen", "画面", "화면"], ["全屏", "Fullscreen", "全画面", "전체화면"], ["免费", "Free", "無料", "무료"], ["免单", "Free order", "無料注文", "무료 주문"], ["红包", "Red packet", "紅包", "홍바오"], ["红色", "Red", "赤", "빨강"], ["班次", "Shift", "シフト", "교대"], ["早班", "Morning shift", "早番", "아침 근무"], ["键盘", "Keyboard", "キーボード", "키보드"], ["按键", "Key", "キー", "키"], ["任意", "Any", "任意", "임의"], ["整体", "Overall", "全体", "전체"], ["打卡", "Clock in", "打刻", "출근 체크"], ["只有", "Only", "のみ", "만"], ["只要", "As long as", "只要", "하기만 하면"], ["进货", "Stock in", "仕入", "입고"], ["进店", "Enter store", "入店", "입점"], ["补货", "Restock", "補充", "보충"], ["补打", "Reprint", "再印刷", "재출력"], ["补充", "Supplement", "補充", "보충"], ["边界", "Boundary", "境界", "경계"], ["边框", "Border", "枠", "테두리"], ["扫描", "Scan", "スキャン", "스캔"], ["终端", "Terminal", "端末", "단말"], ["端口", "Port", "ポート", "포트"], ["常用", "Common", "常用", "자주 사용"], ["经常", "Often", "よく", "자주"], ["群组", "Group", "グループ", "그룹"], ["使用", "Use", "使用", "사용"], ["用户", "User", "ユーザー", "사용자"], ["定制", "Custom", "カスタム", "맞춤"], ["定价", "Pricing", "価格設定", "가격 설정"], ["定金", "Deposit", "手付金", "계약금"], ["需要", "Need", "必要", "필요"], ["需求", "Demand", "需要", "수요"], ["盒子", "Box", "箱", "상자"], ["度数", "Degree", "度数", "도수"], ["程度", "Degree", "程度", "정도"], ["温度", "Temperature", "温度", "온도"], ["并且", "And", "かつ", "그리고"], ["合并", "Merge", "結合", "합치기"], ["一楼", "1st floor", "1階", "1층"], ["二楼", "2nd floor", "2階", "2층"], ["三楼", "3rd floor", "3階", "3층"], ["直到", "Until", "まで", "까지"], ["至多", "At most", "最大", "최대"], ["至少", "At least", "最低", "최소"], ["进度", "Progress", "進捗", "진행도"], ["速度", "Speed", "速度", "속도"], ["每次", "Each time", "毎回", "매번"], ["每个", "Each", "各", "각"], ["奖池", "Prize pool", "賞金プール", "상금 풀"], ["扫码", "Scan code", "コードスキャン", "코드 스캔"], ["带宽", "Bandwidth", "帯域幅", "대역폭"], ["包裹", "Package", "小包", "소포"], ["全部", "All", "全部", "전체"], ["普通", "Regular", "通常", "일반"], ["银卡", "Silver card", "シルバーカード", "실버 카드"], ["金卡", "Gold card", "ゴールドカード", "골드 카드"], ["钻石卡", "Diamond card", "ダイヤカード", "다이아 카드"], ["总店", "Main store", "本店", "본점"], ["分店", "Branch", "支店", "지점"], ["二店", "Second store", "2号店", "2호점"], ["小助手", "Assistant", "アシスタント", "도우미"], ["爱快", "iKuai", "iKuai", "iKuai"], ["粮油", "Grain & oil", "穀物油", "곡물유"], ["副食", "Non-staple food", "副食品", "부식품"], ["批发", "Wholesale", "卸売", "도매"], ["蔬菜", "Vegetables", "野菜", "채소"], ["配送中心", "Distribution center", "配送センター", "배송 센터"], ["肉类", "Meat", "肉類", "육류"], ["餐具", "Tableware", "食器", "식기"], ["耗材", "Consumables", "消耗品", "소모품"], ["商城", "Mall", "モール", "몰"]];
I18N_EXTRA3.forEach(function(r){I18N_MAP.en[r[0]]=r[1];I18N_MAP.ja[r[0]]=r[2];I18N_MAP.ko[r[0]]=r[3]});
var I18N_EXTRA5=[["全部桌台预定情况","All table reservations","全卓の予約状況","전체 테이블 예약 현황"],["点这桌订座","Tap to reserve this table","この卓を予約","이 테이블 예약하기"],["生日宴","Birthday banquet","誕生日宴会","생일 연회"],["寿宴","Longevity banquet","長寿宴会","장수 연회"],["升学宴","Graduation banquet","進学宴会","진학 연회"],["乔迁宴","Housewarming banquet","新居宴会","집들이 연회"],["谢师宴","Teacher-appreciation banquet","謝恩宴会","스승 감사 연회"],["商务宴请","Business banquet","接待宴会","비즈니스 연회"],["公司年会","Company annual party","会社忘年会","회사 송년회"]];
I18N_EXTRA5.forEach(function(r){I18N_MAP.en[r[0]]=r[1];I18N_MAP.ja[r[0]]=r[2];I18N_MAP.ko[r[0]]=r[3]});
var I18N_EXTRA4=[["都享", "both apply", "両方適用", "둘 다 적용"], ["只享", "only", "のみ", "만 적용"], ["保级", "keep level", "ランク維持", "등급 유지"], ["降级", "downgrade", "降格", "등급 하락"], ["累计消费", "total spending", "累計消費", "누적 소비"], ["权益卡", "Benefit card", "特典カード", "혜택 카드"], ["券包", "Coupon pack", "クーポンパック", "쿠폰 팩"], ["沉睡唤醒", "Win-back", "休眠喚起", "휴면 깨우기"], ["圈人", "Audience", "対象選定", "대상 선정"], ["有礼", "gift offer", "特典あり", "혜택"], ["会员日", "Member day", "会員デー", "회원 데이"], ["双倍积分", "double points", "ポイント2倍", "포인트 2배"], ["专享", "exclusive", "専用", "전용"], ["满减", "spend & save", "満額割引", "금액 할인"], ["积分兑换", "Points exchange", "ポイント交換", "포인트 교환"], ["拉新", "Referral", "新規紹介", "신규 유치"], ["开卡礼", "Welcome gift", "入会特典", "가입 혜택"], ["生日礼", "Birthday gift", "誕生日特典", "생일 혜택"], ["发券", "Issue coupons", "クーポン配布", "쿠폰 발급"], ["储值套餐", "Top-up package", "チャージパック", "충전 패키지"], ["充值赠送", "Top-up bonus", "チャージ特典", "충전 보너스"], ["等级折扣", "Level discount", "ランク割引", "등급 할인"], ["会员价", "Member price", "会員価格", "회원가"]];
[["移动端","Mobile","モバイル端末","모바일 단말"],
 ["配色方案","Color scheme","配色","색상 구성"],
 ["配色","Color scheme","配色","색상"],
 ["背景壁纸","Wallpaper","壁紙","배경화면"],
 ["时钟","Clock","時計","시계"],
 ["触摸屏","Touchscreen","タッチパネル","터치스크린"],
 ["开始营业","Start business","営業開始","영업 시작"],
 ["移动","Move","移動","이동"]
].forEach(function(r){I18N_MAP.en[r[0]]=r[1];I18N_MAP.ja[r[0]]=r[2];I18N_MAP.ko[r[0]]=r[3]});
/* hardfix-ui 2026-12-20: 英韩半译残留补词（remote/monitor/members/stock/chat/bills 高频） */
var I18N_EXTRA6=[
["洞察","Insights","インサイト","인사이트"],["高价值会员洞察","High-value member insights","高価値会員インサイト","고가치 회원 인사이트"],
["远程维护","Remote maintenance","リモート保守","원격 유지보수"],["云端账号登录","Cloud account login","クラウドログイン","클라우드 계정 로그인"],
["发送诊断包","Send diagnostic package","診断パッケージ送信","진단 패키지 보내기"],["诊断包","Diagnostic package","診断パッケージ","진단 패키지"],
["生成并预览","Generate & preview","生成してプレビュー","생성 및 미리보기"],["共享桌面","Share desktop","画面共有","데스크톱 공유"],
["观看","View only","閲覧","보기"],["允许操作","Allow control","操作を許可","조작 허용"],["允许客服操作","Allow support control","サポート操作を許可","고객지원 조작 허용"],
["鼠标键盘","mouse & keyboard","マウス・キーボード","마우스·키보드"],["鼠标","Mouse","マウス","마우스"],
["接收修复指令","Receive repair commands","修復コマンド受信","복구 명령 수신"],["修复指令","Repair commands","修復コマンド","복구 명령"],
["此设备只能观看","This device is view-only","この端末は閲覧のみ","이 기기는 보기 전용"],["不能被操作","cannot be controlled","操作できません","조작할 수 없음"],
["客服操作记录","Support action log","サポート操作記録","고객지원 조작 기록"],["暂无记录","No records","記録なし","기록 없음"],
["云端登录","Cloud login","クラウドログイン","클라우드 로그인"],["一帧","per frame","フレーム","프레임"],
["浏览器提供","from browser","ブラウザ提供","브라우저 제공"],["未提供","Not provided","未提供","미제공"],["未检测","Not tested","未検出","미측정"],
["实测","Measured","実測","실측"],["估算","Estimated","推定","추정"],["网络延迟","Network latency","ネットワーク遅延","네트워크 지연"],
["丢包","Packet loss","パケットロス","패킷 손실"],["管理员终端执行","run in admin terminal","管理者ターミナルで実行","관리자 터미널에서 실행"],
["复制电脑设置命令","Copy PC settings command","PC設定コマンドをコピー","PC 설정 명령 복사"],["电脑设置命令","PC settings command","PC設定コマンド","PC 설정 명령"],
["本机状态","This device","この端末の状態","이 기기 상태"],["已联网","Online","接続済み","온라인"],["网络类型","Network type","ネットワーク種別","네트워크 유형"],
["连接方式","Connection","接続方式","연결 방식"],["下行速度","Download speed","下り速度","다운로드 속도"],["自动设置","Auto setup","自動設定","자동 설정"],
["近30天","Last 30 days","直近30日","최근 30일"],["近90天","Last 90 days","直近90日","최근 90일"],["近一年","Last year","直近1年","최근 1년"],
["城市","City","都市","도시"],["自营","Own store","自営","직영"],["概览","Overview","概要","개요"],["购物卡","Shopping card","ショッピングカード","쇼핑카드"],
["画像","Profile","プロフィール","프로필"],["暗号口令","Passcode","合言葉","암호"],["曝光","Exposure","露出","노출"],["零头","Small change","端数","잔돈"],
["自带","Built-in","内蔵","내장"],["楼层价","Floor price","フロア価格","층별 가격"],["餐饮集团","Restaurant group","飲食グループ","외식 그룹"],
["集团总部","Group HQ","グループ本部","그룹 본사"],["发布集团消息","Post group message","グループメッセージ投稿","그룹 메시지 게시"],
["昨日营业额","Yesterday revenue","昨日の売上","어제 매출"],["全员群","All-staff group","全員グループ","전직원 그룹"],
["店长群","Manager group","店長グループ","점장 그룹"],["工作群","Work group","仕事グループ","업무 그룹"],["交流群","Chat group","交流グループ","교류 그룹"],
["集团通知","Group notice","グループ通知","그룹 공지"],["群公告","Group announcement","グループお知らせ","그룹 공지"],["置顶","Pin","固定","상단 고정"],
["已读","Read","既読","읽음"],["未读","Unread","未読","안 읽음"],["群设置","Group settings","グループ設定","그룹 설정"],
["储值方案推荐","Top-up plan picks","チャージ方案おすすめ","충전 방안 추천"],["会员卡查询","Member card lookup","会員カード照会","회원 카드 조회"],
["会员短信","Member SMS","会員SMS","회원 문자"],["沉睡唤醒","Win-back","休眠掘り起こし","휴면 회원 깨우기"],["日常办理","Daily tasks","日常業務","일상 처리"],
["财务流水","Finance history","財務履歴","재무 내역"],["等级权益","Levels & benefits","ランク特典","등급 혜택"],["活动与权益","Promos & benefits","イベント・特典","이벤트·혜택"],
["数据管理","Data","データ管理","데이터 관리"],["会员设置","Member settings","会員設定","회원 설정"],["暂无储值活动","No top-up promo","チャージイベントなし","충전 이벤트 없음"],
["会员数","Members","会員数","회원 수"],["本月储值到账","Top-ups this month","今月のチャージ","이번 달 충전"],["储值充值","Top up","チャージ","충전"],
["储值活动","Top-up promo","チャージイベント","충전 이벤트"],["余额明细","Balance details","残高明細","잔액 내역"],["调整储值","Adjust balance","残高調整","잔액 조정"],
["套餐名","Package name","パッケージ名","패키지명"],["储值额","Top-up amount","チャージ額","충전액"],["赠送额","Bonus amount","特典額","증정액"],
["赠积分","Bonus points","特典ポイント","증정 포인트"],["赠送方式","Bonus type","特典方式","증정 방식"],["固定赠送","Fixed bonus","固定特典","고정 증정"],
["按比例赠送","Bonus by ratio","割合特典","비율 증정"],["赠送比例","Bonus ratio","特典割合","증정 비율"],["赠积分方式","Points type","ポイント方式","포인트 방식"],
["固定积分","Fixed points","固定ポイント","고정 포인트"],["按比例积分","Points by ratio","割合ポイント","비율 포인트"],["积分比例","Points ratio","ポイント割合","포인트 비율"],
["每元积分","points per yuan","1元あたりポイント","원당 포인트"],["赠送额有效期","Bonus validity","特典有効期限","증정액 유효기간"],
["储值有效期","Balance validity","残高有効期限","잔액 유효기간"],["适用会员等级","For levels","対象ランク","적용 등급"],["全部会员","All members","全会員","전체 회원"],
["适用门店","For stores","対象店舗","적용 매장"],["全部门店","All stores","全店舗","전체 매장"],["门店通用","Valid at all stores","全店舗共通","전 매장 공통"],
["仅本店","This store only","当店のみ","본점만"],["赠优惠券","Bonus coupon","特典クーポン","증정 쿠폰"],["不赠券","No coupon","クーポンなし","쿠폰 없음"],
["赠券张数","Coupons given","クーポン枚数","쿠폰 수량"],["赠菜品","Bonus dish","特典料理","증정 메뉴"],["不赠菜","No dish","料理なし","메뉴 없음"],
["每人限购次数","Per-person limit","1人あたり上限","1인 구매 제한"],["单会员最大充值次数","Max top-ups per member","会員あたり最大チャージ回数","회원당 최대 충전 횟수"],
["仅首次充值","First top-up only","初回チャージのみ","첫 충전만"],["不限","No limit","制限なし","제한 없음"],["仅首次","First only","初回のみ","첫 회만"],
["开始日期","Start date","開始日","시작일"],["结束日期","End date","終了日","종료일"],["时段展示","Show schedule","表示スケジュール","표시 시간대"],
["展示日","Show day","表示日","표시일"],["每周几","weekday","曜日","요일"],["每月几号","day of month","毎月何日","매월 며칠"],
["退款赠送额扣回","Bonus clawback on refund","返金時の特典差し引き","환불 시 증정액 차감"],["扣回赠送额","Claw back bonus","特典を差し引く","증정액 차감"],
["不扣回","Keep bonus","差し引かない","차감 안 함"],["按比例扣回","Claw back by ratio","割合で差し引く","비율 차감"],["消费顺序","Spend order","消費順序","소비 순서"],
["先赠送后本金","Bonus first","特典から先に","증정액 먼저"],["先本金后赠送","Principal first","元金から先に","원금 먼저"],
["可开发票","Invoice available","領収書可","영수증 가능"],["可开","Available","可","가능"],["不可开","Not available","不可","불가"],
["储值倍数规则","Top-up multiple rule","チャージ倍数ルール","충전 배수 규칙"],["首次使用储值比例上限","First-use balance cap","初回利用上限割合","첫 사용 잔액 비율 상한"],
["自定义储值向下匹配档位","Match custom top-up down","カスタムチャージを下の档に合わせる","맞춤 충전 하위 등급 매칭"],
["自动匹配","Auto match","自動マッチ","자동 매칭"],["不匹配","No match","マッチしない","매칭 안 함"],["推荐标签","Tag","おすすめタグ","추천 태그"],
["排序","Sort","並び順","정렬"],["积分有效期","Points validity","ポイント有効期限","포인트 유효기간"],["长期","No expiry","無期限","무기한"],
["积分过期提前提醒","Points expiry reminder","ポイント期限リマインダー","포인트 만료 알림"],["兑换门槛","Redeem threshold","交換条件","교환 조건"],
["最低积分","Min points","最低ポイント","최소 포인트"],["每人每日兑换次数","Daily redeems per person","1日あたり交換回数","1인 일일 교환 횟수"],
["每人每日兑换积分上限","Daily points cap per person","1日あたりポイント上限","1인 일일 포인트 상한"],
["兑菜品","Redeem dish","料理と交換","메뉴 교환"],["每1元菜价所需积分","points per yuan of dish price","料理1元あたりポイント","메뉴 가격 원당 포인트"],
["兑余额","Redeem balance","残高と交換","잔액 교환"],["兑优惠券","Redeem coupon","クーポンと交換","쿠폰 교환"],["兑礼品","Redeem gift","ギフトと交換","선물 교환"],
["积分兑礼品","Points gifts","ポイントギフト","포인트 선물"],["礼品名","Gift name","ギフト名","선물명"],["所需积分","Points needed","必要ポイント","필요 포인트"],
["加现金","Add cash","現金追加","현금 추가"],["每人限兑","Per-person redeem limit","1人あたり交換上限","1인 교환 제한"],
["新建礼品","New gift","ギフト追加","선물 추가"],["保存积分规则","Save points rules","ポイントルール保存","포인트 규칙 저장"],
["清理过期积分","Clear expired points","期限切れポイント整理","만료 포인트 정리"],["批量清已关闭","Clear closed","閉じたものを一括削除","닫힌 항목 일괄 삭제"],
["新建储值套餐","New top-up package","チャージパッケージ追加","충전 패키지 추가"],["复制套餐","Copy package","パッケージ複製","패키지 복사"],
["复制内容","Copy details","内容をコピー","내용 복사"],["已启用","Enabled","有効","사용 중"],["已关闭","Closed","閉鎖","닫힘"],
["到账","Credited","入金","입금"],["每人限购","Limit per person","1人あたり上限","1인 제한"],["即日起","From today","本日から","오늘부터"],
["一对多加工","One-to-many processing","一対多加工","일대다 가공"],["一对多加工模板","One-to-many template","一対多テンプレート","일대다 템플릿"],
["销售单据导入","Sales document import","販売伝票取込","판매 전표 가져오기"],["期初台账调整表","Opening ledger adjustment","期首台帳調整表","기초 원장 조정표"],
["成本采购报表","Cost & purchasing report","原価・仕入レポート","원가·구매 리포트"],["连锁报表分析","Chain report analysis","チェーン分析","체인 리포트 분석"],
["采购管理","Purchasing","仕入管理","구매 관리"],["定价管理","Pricing","価格管理","가격 관리"],["连锁物流单据","Chain logistics documents","チェーン物流伝票","체인 물류 전표"],
["库存管理","Inventory","在庫管理","재고 관리"],["原料库存","Ingredient stock","原材料在庫","원재료 재고"],["库存总览","Stock overview","在庫概要","재고 개요"],
["期初入库","Opening stock-in","期首入庫","기초 입고"],["扣税入库","Tax-deducted stock-in","税控除入庫","세금 차감 입고"],
["部门领料","Department issue","部門出庫","부서 재료 출고"],["综合入库","Combined stock-in","総合入庫","종합 입고"],["移库单","Transfer note","移動伝票","이동 전표"],
["部门调拨","Department transfer","部門移動","부서 이동"],["采购退货","Purchase return","仕入返品","구매 반품"],["部门退料","Department return","部門返却","부서 자재 반품"],
["销售出库","Sales stock-out","販売出庫","판매 출고"],["外销单","External sales note","外販伝票","외부 판매 전표"],["销售退货","Sales return","販売返品","판매 반품"],
["原料报损","Ingredient loss","原材料ロス","원재료 손실"],["半成品入库","Semi-finished stock-in","半製品入庫","반제품 입고"],
["半成品加工","Semi-finished processing","半製品加工","반제품 가공"],["其它出库","Other stock-out","その他出庫","기타 출고"],["其它入库","Other stock-in","その他入庫","기타 입고"],
["交账补出库","Handover catch-up out","精算補充出庫","정산 보충 출고"],["抽盘单","Spot count sheet","抜き取り棚卸伝票","표본 실사 전표"],
["供应商验货单据","Supplier inspection","仕入先検収伝票","공급업체 검수 전표"],["委外加工","Outsourced processing","外注加工","외주 가공"],
["分拣配送","Sorting & delivery","仕分け配送","분류 배송"],["溯源承诺书","Traceability pledge","トレーサビリティ誓約","이력 추적 서약"],
["质检抽检","Quality spot check","品質抜き取り検査","품질 표본 검사"],["出入库流水","Stock history","入出庫履歴","입출고 내역"],
["账务管理","Accounting","会計管理","회계 관리"],["库存报表","Stock report","在庫レポート","재고 리포트"],["出入库报表","In/out report","入出庫レポート","입출고 리포트"],
["报表分析","Report analysis","レポート分析","리포트 분석"],["报销管理","Reimbursement","経費精算管理","비용 청구 관리"],["商城","Mall","モール","쇼핑몰"],
["会计期核算","Accounting period","会計期間精算","회계 기간 정산"],["反月结","Reopen month","月次締め取消","월 마감 취소"],
["盘点单价调整","Count price adjustment","棚卸単価調整","실사 단가 조정"],["发票管理","Invoices","領収書管理","영수증 관리"],["账龄分析","Aging analysis","年齢分析","연령 분석"],
["对账月结","Reconciliation & month-end","照合・月締め","대조·월 마감"],["总览","Overview","概要","개요"],["库存流程图","Stock flowchart","在庫フロー図","재고 흐름도"],
["基础设置","Basic settings","基本設定","기본 설정"],["主机","Main device","メイン端末","주 기기"],["设置","Settings","設定","설정"],
["返回","Back","戻る","뒤로"],["未连接","Not connected","未接続","미연결"],["本机消息","Local messages","ローカルメッセージ","로컬 메시지"],
["通话未接通","Calls not connected","通話未接続","통화 미연결"],["在线客服","Support","オンラインサポート","온라인 고객지원"],
["联系人","Contacts","連絡先","연락처"],["集团通讯","Group comms","グループ通信","그룹 통신"],["考勤打卡","Attendance","勤怠","출퇴근"],
["审批","Approvals","承認","승인"],["排班","Schedule","シフト","근무표"],["我的资料","My profile","マイプロフィール","내 정보"],
["计件薪酬","Piece-rate pay","出来高給","건당 급여"],["排班建议","Schedule suggestion","シフト提案","근무표 제안"],
["培训考核","Training & assessment","研修・評価","교육·평가"],["例会记录","Meeting records","例会記録","회의 기록"],
["删除会员","Delete member","会員削除","회원 삭제"],["还款日","Due date","返済日","상환일"],["逾期","Overdue","期限超過","연체"],
["挂账还款","Repay on-account","掛け返済","외상 상환"],["未结清应收","Outstanding receivable","未収金","미결제 미수금"],
["签单单位","Sign-off unit","サイン単位","서명 단위"],["累计消费","Total spent","累計消費","누적 소비"],["消费单数","Orders","注文数","주문 수"]
];
I18N_EXTRA6.forEach(function(r){I18N_MAP.en[r[0]]=r[1];I18N_MAP.ja[r[0]]=r[2];I18N_MAP.ko[r[0]]=r[3]});
I18N_KEYS=Object.keys(I18N_MAP.en).filter(function(k){return k.length>=2})
 .sort(function(a,b){return b.length-a.length});
window._i18nRe=null;
var i18nApplying=false;
var i18nOrig=new WeakMap(),i18nAttrOrig=new WeakMap();
var i18nDone=new WeakMap(),i18nAttrDone=new WeakMap(); /* 已译标记防叠字 */
var _i18nTitleOrig=null;
function restoreUiLang(){
 i18nDone=new WeakMap();i18nAttrDone=new WeakMap();
 if(_i18nTitleOrig)document.title=_i18nTitleOrig;
 var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 var nodes=[],n;
 while((n=walker.nextNode()))nodes.push(n);
 nodes.forEach(function(node){
  var par=node.parentElement;
  if(par&&(par.tagName==="SCRIPT"||par.tagName==="STYLE"))return;
  if(i18nOrig.has(node))node.nodeValue=i18nOrig.get(node)});
 document.querySelectorAll("[placeholder],[aria-label],[title],[alt],input[type=button],input[type=submit]")
  .forEach(function(el){
   var orig=i18nAttrOrig.get(el);
   if(orig)Object.keys(orig).forEach(function(a){
    el.setAttribute(a,orig[a])})})}
/* 商家名/菜名/人名保留原文：翻译前占位保护，译完还原 */
var i18nProtected=null;
function __fsc105839(__fsL105838){
__fsL105838.add=function add(n){n=(n||"")+"".trim();if(n.length>=2&&/[一-鿿]/.test(n)&&!__fsL105838.seen[n]){__fsL105838.seen[n]=1;__fsL105838.names.push(n)}};
}
function __fsc105840(__fsL105838){
if(S.store)__fsL105838.add(S.store.name);
if(S.brand)__fsL105838.add(S.brand.name);
(S.dishes||[]).forEach(function(d){__fsL105838.add(d.name)});
(S.members||[]).forEach(function(m){__fsL105838.add(m.name)});
(S.staff||S.employees||[]).forEach(function(m){__fsL105838.add(m.name)});
(S.storeAccounts||[]).forEach(function(m){__fsL105838.add(m.storeName)});
if(S.loginUser)__fsL105838.add(S.loginUser.name);
if(S.currentUser)__fsL105838.add(S.currentUser.name);
if(typeof loginProfile==="function"){__fsL105838._lp=(loginProfile());if(__fsL105838._lp)__fsL105838.add(__fsL105838._lp.name)}
if(S.group)__fsL105838.add(S.group.name);
}
function __fsc105841(__fsL105838){
(S.suppliers||[]).forEach(function(m){__fsL105838.add(m.name)});
(S.reservations||[]).forEach(function(r){__fsL105838.add(r.guest);__fsL105838.add(r.customer);__fsL105838.add(r.name);__fsL105838.add(r.sales)});
(S.tables||[]).forEach(function(t){__fsL105838.add(t.waiter)});
(S.bills||[]).forEach(function(b){__fsL105838.add(b.memberName);__fsL105838.add(b.customer);__fsL105838.add(b.waiter)});
}
function __fsc105845(__fsL105838){
if(i18nProtected)return {__r:1,v:(i18nProtected)};
__fsL105838.names=([]);__fsL105838.seen=({});
try{var __fso105842=__fsc105840(__fsL105838);if(!__fso105842)__fso105842=__fsc105841(__fsL105838);if(__fso105842&&(__fso105842.__r||__fso105842.__b||__fso105842.__c))return __fso105842;}catch(__fse105843){__fsL105838.e=__fse105843;var __fso105844=undefined(__fsL105838);if(__fso105844&&(__fso105844.__r||__fso105844.__b||__fso105844.__c))return __fso105844;}
__fsL105838.names.sort(function(a,b){return b.length-a.length});
i18nProtected=__fsL105838.names;
return {__r:1,v:(__fsL105838.names)};
}
function i18nProtectedNames(){var __fsL105838={__this:this,__args:arguments};var __hs=[__fsc105839,__fsc105845];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105838);if(__o&&__o.__r)return __o.v}}
var i18nCache={};
function translateText(t,lang){
 if(!t||!/[一-鿿]/.test(t))return t;
 var _ck=lang+"\u0000"+t;
 if(i18nCache[_ck]!=null)return i18nCache[_ck];
 var _r=translateTextRaw(t,lang);
 if(Object.keys(i18nCache).length>8000)i18nCache={};
 i18nCache[_ck]=_r;return _r}
/* 单字兜底：词典没收的碎片单字也译，不留中文尾巴（人名/店名/菜名已占位保护） */
var I18N_CHAR={en:{"表": "table", "部": "Dept", "图": "Chart", "单": "form", "券": "Coupon", "码": "Code", "点": "point", "日": "Day", "月": "Month", "年": "Year", "时": "Time", "分": "min", "秒": "sec", "人": "people", "桌": "table", "台": "table", "间": "between", "厅": "hall", "区": "area", "类": "type", "项": "item", "条": "items", "个": "pcs", "份": "copy", "斤": "jin", "克": "g", "元": "yuan", "满": "spend", "减": "off", "赠": "free", "送": "free", "换": "exchange", "退": "refund", "改": "change", "删": "Delete", "查": "Check", "看": "View", "选": "Select", "填": "Fill", "输": "Enter", "入": "in", "出": "out", "上": "up", "下": "down", "左": "left", "右": "right", "前": "before", "后": "after", "内": "within", "外": "out", "中": "center", "大": "large", "小": "small", "高": "high", "低": "low", "长": "long", "短": "short", "宽": "width", "深": "dark", "浅": "light", "圆": "round", "方": "square", "直": "straight", "新": "new", "旧": "old", "好": "good", "差": "poor", "多": "more", "少": "less", "全": "all", "半": "half", "双": "double", "总": "total", "共": "total", "计": "total", "合": "total", "税": "tax", "费": "fee", "价": "price", "额": "amount", "款": "payment", "账": "bill", "票": "ticket", "证": "certificate", "卡": "card", "会": "member", "员": "staff", "客": "guest", "商": "merchant", "店": "store", "家": "home", "厂": "factory", "库": "warehouse", "仓": "warehouse", "货": "goods", "品": "items", "菜": "dish", "餐": "meal", "饮": "drink", "食": "food", "酒": "wine", "茶": "tea", "汤": "soup", "肉": "meat", "鱼": "fish", "虾": "shrimp", "鸡": "chicken", "鸭": "duck", "猪": "pork", "牛": "beef", "羊": "lamb", "蛋": "egg", "米": "rice", "面": "noodles", "粉": "powder", "油": "oil", "盐": "salt", "糖": "sugar", "醋": "vinegar", "酱": "sauce", "葱": "scallion", "姜": "ginger", "蒜": "garlic", "椒": "pepper", "辣": "spicy", "酸": "sour", "甜": "sweet", "苦": "bitter", "咸": "salty", "香": "fragrant", "鲜": "fresh", "热": "hot", "冷": "cold", "温": "warm", "冰": "ice", "冻": "frozen", "烤": "roast", "炸": "fried", "蒸": "steamed", "煮": "boiled", "炒": "stir-fried", "炖": "stewed", "拌": "mixed", "切": "cut", "称": "weigh", "量": "quantity", "重": "weight", "轻": "light", "厚": "thick", "薄": "thin", "粗": "coarse", "细": "fine", "硬": "hard", "软": "soft", "干": "dry", "湿": "wet", "净": "net", "脏": "dirty", "空": "sky", "缺": "missing", "余": "remaining", "剩": "remaining", "够": "enough", "超": "over", "限": "limit", "准": "standard", "规": "rule", "法": "method", "式": "style", "样": "style", "色": "color", "光": "light", "影": "shadow", "声": "sound", "音": "sound", "文": "text", "字": "character", "号": "number", "名": "name", "姓": "surname", "性": "gender", "龄": "age", "址": "address", "话": "phone", "机": "machine", "器": "device", "设": "settings", "置": "set", "管": "manage", "理": "manage", "控": "control", "监": "monitor", "测": "test", "试": "test", "验": "verify", "审": "review", "核": "check", "算": "calculate", "统": "statistics", "析": "analysis", "比": "ratio", "率": "rate", "占": "share", "增": "increase", "降": "decrease", "升": "rise", "跌": "fall", "涨": "rise", "平": "flat", "稳": "stable", "动": "move", "静": "still", "停": "stop", "止": "stop", "始": "start", "终": "end", "结": "end", "开": "open", "关": "close", "启": "start", "闭": "close", "锁": "lock", "解": "unlock", "绑": "bind", "无": "None", "有": "Yes", "是": "Yes", "否": "No", "不": "not", "未": "not-yet", "已": "done", "将": "will", "要": "need", "可": "can", "能": "energy", "应": "should", "须": "must", "必": "must", "请": "please", "谢": "thanks", "欢": "welcome", "迎": "welcome", "接": "receive", "收": "receive", "发": "send", "取": "take", "拿": "take", "放": "put", "存": "save", "储": "store", "备": "backup", "档": "archive", "案": "case", "录": "record", "记": "record", "志": "log", "史": "history", "今": "today", "明": "tomorrow", "昨": "yesterday", "早": "morning", "晚": "evening", "夜": "night", "午": "noon", "晨": "morning", "周": "week", "期": "period", "效": "valid", "与": "and", "和": "and", "及": "and", "或": "or", "但": "but", "而": "and", "则": "rule", "若": "if", "如": "if", "当": "when", "里": "inside", "处": "place", "所": "place", "者": "person", "我": "me", "你": "you", "他": "he", "她": "she", "它": "it", "这": "this", "那": "that", "哪": "which", "谁": "who", "什": "what", "怎": "how", "为": "for", "因": "because", "以": "so", "故": "so", "于": "at", "在": "at", "从": "from", "到": "to", "向": "to", "对": "to", "给": "to", "被": "by", "让": "let", "使": "make", "由": "by", "经": "via", "过": "past", "往": "to", "朝": "to", "沿": "along", "顺": "along", "逆": "against", "反": "reverse", "正": "correct", "误": "error", "错": "wrong", "真": "true", "假": "false", "实": "real", "虚": "virtual", "按": "by", "域": "domain", "副": "deputy", "主": "main", "次": "sub", "第": "No.", "层": "floor", "楼": "floor", "栋": "building", "座": "seat", "位": "seat", "排": "row", "列": "column", "行": "travel", "页": "page", "版": "version", "本": "book", "卷": "volume", "册": "book", "张": "sheet", "片": "piece", "块": "piece", "根": "stick", "支": "stick", "瓶": "bottle", "杯": "cup", "碗": "bowl", "盘": "plate", "锅": "pot", "刀": "knife", "叉": "fork", "勺": "spoon", "筷": "chopsticks", "椅": "chair", "凳": "stool", "床": "bed", "门": "door", "窗": "window", "墙": "wall", "地": "floor", "天": "day", "气": "air", "水": "water", "火": "fire", "电": "electricity", "网": "network", "线": "line", "路": "road", "车": "car", "船": "boat", "飞": "fly", "旅": "trip", "游": "tour", "玩": "play", "乐": "fun", "歌": "song", "舞": "dance", "画": "painting", "书": "book", "读": "read", "写": "write", "听": "listen", "说": "speak", "讲": "speak", "谈": "talk", "聊": "chat", "问": "ask", "答": "answer", "思": "think", "想": "think", "知": "know", "懂": "understand", "学": "learn", "教": "teach", "练": "practice", "习": "learn", "考": "exam", "题": "question", "目": "item", "标": "mark", "例": "example", "模": "model", "型": "type", "形": "shape", "状": "shape", "态": "state", "势": "trend", "力": "force", "质": "quality", "数": "number", "符": "symbol", "件": "item", "物": "item", "资": "asset", "产": "product", "业": "business", "务": "service", "事": "matter", "情": "feeling", "感": "feeling", "觉": "feeling", "心": "heart", "脑": "brain", "身": "body", "手": "hand", "脚": "foot", "头": "head", "脸": "face", "眼": "eye", "耳": "ear", "口": "mouth", "鼻": "nose", "牙": "tooth", "舌": "tongue", "颈": "neck", "肩": "shoulder", "背": "back", "胸": "chest", "腹": "abdomen", "腰": "waist", "腿": "leg", "膝": "knee", "指": "finger", "掌": "palm", "拳": "fist"},ko:{"表": "표", "部": "부", "图": "차트", "单": "주문", "券": "쿠폰", "码": "코드", "点": "포인트", "日": "일", "月": "월", "年": "년", "时": "시간", "分": "분", "秒": "초", "人": "명", "桌": "테이블", "台": "테이블", "间": "룸", "厅": "홀", "区": "구역", "类": "종류", "项": "항목", "条": "건", "个": "개", "份": "인분", "斤": "근", "克": "g", "元": "원", "满": "이상", "减": "할인", "赠": "증정", "送": "증정", "换": "교환", "退": "환불", "改": "변경", "删": "삭제", "查": "조회", "看": "보기", "选": "선택", "填": "입력", "输": "입력", "入": "입", "出": "출", "上": "위", "下": "아래", "左": "왼쪽", "右": "오른쪽", "前": "전", "后": "후", "内": "내", "外": "외", "中": "중", "大": "대", "小": "소", "高": "고", "低": "저", "长": "장", "短": "단", "宽": "너비", "深": "진한", "浅": "연한", "圆": "원", "方": "사각", "直": "직선", "新": "신", "旧": "구", "好": "좋음", "差": "나쁨", "多": "많음", "少": "적음", "全": "전체", "半": "반", "双": "듀얼", "总": "총", "共": "총", "计": "계", "合": "합", "税": "세", "费": "비", "价": "가격", "额": "액", "款": "대금", "账": "계산서", "票": "표", "证": "증", "卡": "카드", "会": "회원", "员": "직원", "客": "고객", "商": "가맹", "店": "매장", "家": "집", "厂": "공장", "库": "창고", "仓": "창고", "货": "상품", "品": "품목", "菜": "메뉴", "餐": "식사", "饮": "음료", "食": "음식", "酒": "술", "茶": "차", "汤": "탕", "肉": "고기", "鱼": "생선", "虾": "새우", "鸡": "닭", "鸭": "오리", "猪": "돼지", "牛": "소", "羊": "양", "蛋": "계란", "米": "쌀", "面": "면", "粉": "가루", "油": "기름", "盐": "소금", "糖": "설탕", "醋": "식초", "酱": "소스", "葱": "파", "姜": "생강", "蒜": "마늘", "椒": "후추", "辣": "매운", "酸": "신", "甜": "단", "苦": "쓴", "咸": "짠", "香": "향", "鲜": "신선", "热": "뜨거운", "冷": "차가운", "温": "따뜻한", "冰": "얼음", "冻": "냉동", "烤": "구이", "炸": "튀김", "蒸": "찜", "煮": "삶은", "炒": "볶음", "切": "자르기", "量": "수량", "重": "무게", "轻": "가벼운", "空": "빈", "缺": "부족", "余": "잔여", "剩": "남음", "超": "초과", "限": "제한", "准": "기준", "规": "규칙", "法": "방법", "式": "방식", "样": "모양", "色": "색상", "光": "빛", "文": "텍스트", "字": "글자", "号": "번호", "名": "이름", "话": "전화", "机": "기기", "器": "기기", "设": "설정", "管": "관리", "理": "관리", "控": "제어", "监": "모니터", "测": "측정", "试": "시험", "验": "검증", "审": "심사", "核": "확인", "算": "계산", "统": "통계", "析": "분석", "比": "비율", "率": "율", "占": "점유", "增": "증가", "降": "감소", "升": "상승", "无": "없음", "有": "있음", "是": "예", "否": "아니오", "不": "아니", "未": "미", "已": "완료", "请": "주세요", "谢": "감사", "接": "받기", "收": "수령", "发": "발송", "取": "수령", "存": "저장", "备": "백업", "档": "파일", "案": "안건", "录": "기록", "记": "기록", "志": "로그", "今": "오늘", "明": "내일", "昨": "어제", "早": "아침", "晚": "저녁", "夜": "밤", "午": "점심", "周": "주", "期": "기간", "效": "유효", "与": "와", "和": "와", "及": "및", "或": "또는", "但": "그러나", "我": "나", "你": "당신", "他": "그", "她": "그녀", "这": "이", "那": "그", "哪": "어느", "谁": "누구", "什": "무엇", "为": "위해", "因": "때문에", "在": "에", "从": "에서", "到": "까지", "向": "으로", "对": "에", "给": "에게", "被": "에", "让": "하게", "由": "에", "过": "지나", "正": "정", "误": "오류", "错": "잘못", "真": "진짜", "假": "가짜", "实": "실제", "按": "별", "域": "영역", "副": "부", "主": "주", "次": "부", "第": "제", "层": "층", "楼": "층", "座": "좌석", "位": "자리", "排": "열", "列": "열", "行": "행", "页": "페이지", "版": "버전", "张": "장", "片": "조각", "块": "조각", "瓶": "병", "杯": "컵", "碗": "그릇", "盘": "접시", "门": "문", "窗": "창", "地": "바닥", "天": "하늘", "水": "물", "火": "불", "电": "전기", "网": "네트워크", "线": "선", "路": "길", "车": "차"},ja:{"这": "この", "么": "", "为": "ため", "与": "と", "时": "時", "后": "後", "发": "発", "现": "現", "个": "個", "门": "門", "关": "閉", "开": "開", "闭": "閉", "锁": "錠", "账": "帳", "单": "単", "价": "価", "额": "額", "费": "費", "证": "証", "员": "員", "厂": "工場", "库": "庫", "货": "貨", "饮": "飲", "汤": "湯", "鱼": "魚", "虾": "えび", "鸡": "鶏", "鸭": "鴨", "猪": "豚", "蛋": "卵", "面": "麺", "盐": "塩", "醋": "酢", "酱": "醤", "蒜": "にんにく", "辣": "辛", "甜": "甘", "咸": "しょっぱい", "鲜": "鮮", "热": "熱", "冰": "氷", "冻": "凍", "烤": "焼", "炸": "揚", "炖": "煮込", "拌": "和え", "轻": "軽", "细": "細", "软": "柔", "干": "乾", "净": "浄", "脏": "汚", "满": "満", "剩": "残", "够": "十分", "准": "準", "规": "規", "样": "様", "图": "図", "龄": "齢", "址": "住所", "话": "話", "机": "機", "设": "設", "监": "監", "测": "測", "试": "試", "验": "験", "审": "審", "计": "計", "统": "統", "跌": "下落", "涨": "上昇", "稳": "安定", "动": "動", "终": "終", "结": "結", "启": "啓", "绑": "紐付", "无": "無", "是": "はい", "否": "いいえ", "已": "済", "请": "ください", "谢": "謝", "欢": "歓", "储": "貯", "备": "備", "档": "ファイル", "录": "録", "记": "記", "周": "週", "和": "と", "及": "および", "或": "または", "但": "ただし", "而": "そして", "则": "なら", "若": "もし", "如": "ように", "的": "の", "了": "", "吗": "か", "呢": "ね", "吧": "でしょう", "我": "私", "你": "あなた", "他": "彼", "她": "彼女", "它": "それ", "们": "たち", "那": "その", "哪": "どの", "谁": "誰", "什": "何", "怎": "どう", "因": "ため", "于": "に", "在": "に", "从": "から", "到": "まで", "向": "へ", "对": "に", "给": "に", "被": "に", "把": "を", "让": "させる", "由": "により", "过": "過", "往": "へ", "误": "誤", "错": "間違い", "实": "実", "续": "続", "点": "点", "击": "クリック", "选": "選", "择": "択", "删": "削除", "除": "除", "查": "検索", "询": "照会", "显": "表示", "示": "示", "隐": "隠", "藏": "隠", "添": "追加", "加": "加", "增": "増", "减": "減", "少": "少", "多": "多", "大": "大", "小": "小", "高": "高", "低": "低", "长": "長", "短": "短", "宽": "幅", "窄": "狭", "深": "深", "浅": "浅", "圆": "円", "方": "四角", "直": "直", "弯": "曲", "新": "新", "旧": "旧", "好": "良", "差": "悪", "全": "全", "半": "半", "双": "双", "总": "総", "共": "共", "合": "合", "税": "税", "卡": "カード", "会": "会", "客": "客", "商": "商", "店": "店", "家": "家", "品": "品", "菜": "料理", "餐": "食事", "食": "食", "酒": "酒", "茶": "茶", "肉": "肉", "牛": "牛", "羊": "羊", "米": "米", "粉": "粉", "油": "油", "糖": "糖", "葱": "葱", "姜": "生姜", "椒": "胡椒", "酸": "酸", "苦": "苦", "香": "香", "冷": "冷", "温": "温", "蒸": "蒸", "煮": "煮", "炒": "炒", "切": "切", "称": "量", "量": "量", "重": "重", "厚": "厚", "薄": "薄", "粗": "粗", "硬": "硬", "湿": "湿", "空": "空", "缺": "欠", "余": "余", "超": "超", "限": "限", "法": "法", "式": "式", "色": "色", "光": "光", "影": "影", "声": "声", "音": "音", "文": "文", "字": "字", "号": "号", "名": "名", "姓": "姓", "性": "性", "器": "器", "置": "置", "管": "管", "理": "理", "控": "控", "算": "算", "析": "析", "比": "比", "率": "率", "占": "占", "降": "降", "升": "昇", "平": "平", "静": "静", "停": "止", "止": "止", "始": "始", "解": "解", "有": "有", "不": "不", "未": "未", "迎": "迎", "接": "接", "收": "受", "取": "取", "存": "保", "案": "案", "志": "誌", "今": "今", "明": "明", "昨": "昨", "早": "早", "晚": "晩", "夜": "夜", "午": "午", "期": "期", "效": "効"}};
Object.assign(I18N_CHAR.en,{"并": "and", "一": "one", "的": "", "至": "to", "度": "degree", "补": "supplement", "进": "enter", "击": "click", "边": "side", "每": "each", "奖": "prize", "池": "pool", "扫": "scan", "端": "terminal", "带": "with", "包": "package", "了": "", "常": "often", "群": "group", "用": "use", "定": "set", "去": "go", "需": "need", "盒": "box", "屏": "screen", "免": "free", "红": "red", "班": "shift", "就": "then", "键": "key", "体": "body", "打": "call", "只": "only", "么": "", "呢": "", "啊": "", "哦": "", "嗯": "", "哈": "ha", "二": "two", "三": "three", "四": "four", "五": "five", "六": "six", "七": "seven", "八": "eight", "九": "nine", "十": "ten", "百": "hundred", "千": "thousand", "万": "10k", "亿": "100M", "两": "two", "几": "several", "某": "some", "各": "each", "另": "other", "别": "other", "其": "its", "该": "this", "此": "this", "彼": "that", "谁": "who", "何": "what", "怎": "how", "样": "how", "吧": "bar"});Object.assign(I18N_CHAR.ko,{"并": "및", "一": "일", "的": "의", "至": "까지", "度": "도", "补": "보충", "进": "입", "击": "클릭", "边": "쪽", "每": "매", "奖": "상", "池": "풀", "扫": "스캔", "端": "단말", "带": "포함", "包": "포장", "了": "", "常": "자주", "群": "그룹", "用": "사용", "定": "설정", "去": "가기", "需": "필요", "盒": "상자", "屏": "화면", "免": "무료", "红": "빨강", "班": "교대", "就": "바로", "键": "키", "体": "본체", "打": "걸기", "只": "만", "二": "이", "三": "삼", "四": "사", "五": "오", "六": "육", "七": "칠", "八": "팔", "九": "구", "十": "십", "百": "백", "千": "천", "万": "만", "两": "둘", "几": "몇", "各": "각", "另": "다른", "别": "다른", "该": "해당", "此": "이"});Object.assign(I18N_CHAR.ja,{"并": "併", "一": "一", "的": "の", "至": "まで", "度": "度", "补": "補", "进": "進", "击": "撃", "边": "辺", "每": "毎", "奖": "賞", "池": "プール", "扫": "スキャン", "端": "端末", "带": "帯", "包": "包", "常": "常", "群": "群", "用": "用", "定": "定", "去": "去", "需": "需", "盒": "箱", "屏": "画面", "免": "免", "红": "赤", "班": "班", "键": "キー", "体": "体", "打": "打", "只": "のみ", "二": "二", "三": "三", "四": "四", "五": "五", "六": "六", "七": "七", "八": "八", "九": "九", "十": "十", "百": "百", "千": "千", "万": "万", "两": "両", "几": "幾", "各": "各", "另": "別", "别": "別", "该": "該", "此": "此"});
Object.assign(I18N_CHAR.en,{"享": "enjoy", "保": "keep", "累": "total", "权": "rights", "益": "benefit", "沉": "dormant", "睡": "sleep", "圈": "audience", "礼": "gift", "级": "level", "折": "discount", "扣": "deduct", "积": "points", "兑": "exchange"});Object.assign(I18N_CHAR.ko,{"享": "적용", "保": "유지", "累": "누적", "权": "권리", "益": "혜택", "沉": "휴면", "睡": "수면", "圈": "대상", "礼": "혜택", "级": "등급", "折": "할인", "扣": "차감", "积": "포인트", "兑": "교환"});Object.assign(I18N_CHAR.ja,{"享": "適用", "保": "維持", "累": "累計", "权": "権利", "益": "特典", "沉": "休眠", "睡": "睡眠", "圈": "対象", "礼": "特典", "级": "級", "折": "割引", "扣": "控除", "积": "ポイント", "兑": "交換"});
Object.assign(I18N_CHAR.en,{"能":"can","观":"view","帧":"frame","诊":"diagnostic","鼠":"mouse","令":"command","享":"enjoy","主":"main","机":"device"});
Object.assign(I18N_CHAR.ko,{"观":"보기","帧":"프레임","诊":"진단","鼠":"마우스"});
function i18nCharFallback(out,lang){
 if(lang==="ja")return out; /* 日语关单字兜底，未译保持原字不产乱码 */
 var m=I18N_CHAR[lang];if(!m)return out;
 return out.replace(/[\u4e00-\u9fff]/g,function(ch){
  var v=m[ch];if(v==null)return ch;
  if(!v)return "";
  /* 单字兜底也加空格，禁止与相邻译词拼成乱码串（hardfix-ui） */
  return /[A-Za-z\uac00-\ud7a3]/.test(v)?" "+v+" ":v})}
function translateTextRaw(t,lang){
 if(lang==="tw")return toTraditional(t);
 var map=I18N_MAP[lang];if(!map)return t;
 var out=t,held=[];
 /* 日期时钟整段译，禁止逐字拼（12 months20 days / 34 seconds） */
 if(lang==="en"){
  var _MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  out=out.replace(/(\d{1,2})\u6708(\d{1,2})\u65e5/g,function(_,m,d){
   return _MON[Math.min(11,Math.max(0,+m-1))]+" "+(+d)});
  out=out.replace(/\u5468([\u65e5\u4e00\u4e8c\u4e09\u56db\u4e94\u516d])/g,function(_,w){
   return {日:"Sun",一:"Mon",二:"Tue",三:"Wed",四:"Thu",五:"Fri",六:"Sat"}[w]});
  out=out.replace(/(\d+)\s*\u79d2/g,"$1s")}
 if(lang==="ko"){
  out=out.replace(/(\d{1,2})\u6708(\d{1,2})\u65e5/g,"$1\uC6D4 $2\uC77C");
  out=out.replace(/(\d+)\s*\u79d2/g,"$1\uCD08")}
 i18nProtectedNames().forEach(function(n){
  if(out.indexOf(n)>=0){var ph="\uE000"+held.length+"\uE001";held.push(n);
   out=out.split(n).join(ph)}});
 if(!window._i18nRe)window._i18nRe=new RegExp(
  I18N_KEYS.map(function(k){
   return k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}).join("|"),"g");
 var _sp=(lang==="en"||lang==="ko");
 out=out.replace(window._i18nRe,function(k){var v=map[k]||k;
  return _sp&&/[A-Za-z\uac00-\ud7a3]/.test(v)?" "+v+" ":v});
 out=i18nCharFallback(out,lang);
 if(_sp){out=out.replace(/[ ]{2,}/g," ")
  .replace(/ ([,.!?;:%)\]])/g,"$1").replace(/([(\[]) /g,"$1")
  .replace(/ ([\u3001\u3002\uff0c\uff1a\uff1b\uff01\uff1f])/g,"$1")
  .replace(/^ +/,"").replace(/ +$/,"")}
 held.forEach(function(n,i){
  out=out.split("\uE000"+i+"\uE001").join(n)});
 return out}
function __fsc105849(__fsL105846){
__fsL105846.par=(__fsL105846.node.parentElement);
if(__fsL105846.par&&(__fsL105846.par.tagName==="SCRIPT"||__fsL105846.par.tagName==="STYLE"))return {__r:1,v:undefined};
if(__fsL105846.par&&__fsL105846.par.closest&&__fsL105846.par.closest("[data-no-i18n]"))return {__r:1,v:undefined};
__fsL105846.t=(__fsL105846.node.nodeValue);__fsL105846.done=(i18nDone.get(__fsL105846.node));
if(__fsL105846.done&&__fsL105846.done.lang===__fsL105846.__up.lang&&__fsL105846.done.out===__fsL105846.t)return {__r:1,v:undefined};
__fsL105846.src=(__fsL105846.t);
}
function __fsc105850(__fsL105846){
if(i18nOrig.has(__fsL105846.node)&&((__fsL105846.done&&__fsL105846.done.lang!==__fsL105846.__up.lang&&__fsL105846.done.out===__fsL105846.t)
     ||!/[\u4e00-\u9fff]/.test(__fsL105846.t)))__fsL105846.src=i18nOrig.get(__fsL105846.node);
   else if(/[\u4e00-\u9fff]/.test(__fsL105846.t))i18nOrig.set(__fsL105846.node,__fsL105846.t);
__fsL105846.tr=(translateText(__fsL105846.src,__fsL105846.__up.lang));
if(__fsL105846.tr!==__fsL105846.t)__fsL105846.node.nodeValue=__fsL105846.tr
i18nDone.set(__fsL105846.node,{lang:__fsL105846.__up.lang,out:__fsL105846.node.nodeValue})
}
function __fsd105848(Lup,__this,__args,node){var __fsL105846={__up:Lup,__this:__this,__args:__args};__fsL105846.node=node;var __hs=[__fsc105849,__fsc105850];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105846);if(__o&&__o.__r)return __o.v}}
function __fsp105847(__fsL105846){return (function (node){return __fsd105848(__fsL105846,this,arguments,node)})}
function __fsc105855(__fsL105846){
__fsL105846.v=(__fsL105846.__up.el.getAttribute(__fsL105846.a));
if(!__fsL105846.v)return {__r:1,v:undefined};
__fsL105846.ad=(i18nAttrDone.get(__fsL105846.__up.el));
if(__fsL105846.ad&&__fsL105846.ad.lang===__fsL105846.__up.__up.lang&&__fsL105846.ad.vals[__fsL105846.a]===__fsL105846.v)return {__r:1,v:undefined};
__fsL105846._ao=(i18nAttrOrig.get(__fsL105846.__up.el)||{});__fsL105846.src=(__fsL105846.v);
if((__fsL105846.a in __fsL105846._ao)&&((__fsL105846.ad&&__fsL105846.ad.lang!==__fsL105846.__up.__up.lang&&__fsL105846.ad.vals[__fsL105846.a]===__fsL105846.v)
       ||!/[\u4e00-\u9fff]/.test(__fsL105846.v)))__fsL105846.src=__fsL105846._ao[__fsL105846.a];
     else if(/[\u4e00-\u9fff]/.test(__fsL105846.v)){__fsL105846._ao[__fsL105846.a]=__fsL105846.v;i18nAttrOrig.set(__fsL105846.__up.el,__fsL105846._ao)}
__fsL105846.tr=(translateText(__fsL105846.src,__fsL105846.__up.__up.lang));
if(__fsL105846.tr!==__fsL105846.v)__fsL105846.__up.el.setAttribute(__fsL105846.a,__fsL105846.tr)
}
function __fsc105856(__fsL105846){
__fsL105846.nd=(i18nAttrDone.get(__fsL105846.__up.el)||{lang:__fsL105846.__up.__up.lang,vals:{}});
__fsL105846.nd.lang=__fsL105846.__up.__up.lang;
__fsL105846.nd.vals[__fsL105846.a]=__fsL105846.__up.el.getAttribute(__fsL105846.a);
i18nAttrDone.set(__fsL105846.__up.el,__fsL105846.nd)
}
function __fsd105854(Lup,__this,__args,a){var __fsL105846={__up:Lup,__this:__this,__args:__args};__fsL105846.a=a;var __hs=[__fsc105855,__fsc105856];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105846);if(__o&&__o.__r)return __o.v}}
function __fsp105853(__fsL105846){return (function (a){return __fsd105854(__fsL105846,this,arguments,a)})}
function __fsc105857(__fsL105846){
void((["placeholder","aria-label","title","alt","value"]).forEach(__fsp105853(__fsL105846)));
}
function __fsd105852(Lup,__this,__args,el){var __fsL105846={__up:Lup,__this:__this,__args:__args};__fsL105846.el=el;var __hs=[__fsc105857];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105846);if(__o&&__o.__r)return __o.v}}
function __fsp105851(__fsL105846){return (function (el){return __fsd105852(__fsL105846,this,arguments,el)})}
function __fsc105858(__fsL105846){
document.querySelectorAll("option:not([value])").forEach(function(o){
   o.setAttribute("value",o.textContent)});
__fsL105846.walker=(document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT));
__fsL105846.nodes=([]);__fsL105846.n=__fsL105846.n;
while((__fsL105846.n=__fsL105846.walker.nextNode()))__fsL105846.nodes.push(__fsL105846.n);
void((__fsL105846.nodes).forEach(__fsp105847(__fsL105846)));
void((document.querySelectorAll("[placeholder],[aria-label],[title],[alt],input[type=button],input[type=submit]")).forEach(__fsp105851(__fsL105846)));
}
function __fsc105860(__fsL105846){
i18nApplying=false;
try{i18nObserver.observe(document.body,
   {childList:true,subtree:true,characterData:true})}catch(e){}
}
function __fsc105862(__fsL105846){
i18nProtected=null;
__fsL105846.lang=(S.uiLang||"zh");
document.documentElement.lang={zh:"zh-CN",tw:"zh-TW",en:"en",ja:"ja",ko:"ko"}[__fsL105846.lang]||"zh-CN";
if(__fsL105846.lang!=="zh"){if(!_i18nTitleOrig)_i18nTitleOrig=document.title;
  document.title=translateText(_i18nTitleOrig,__fsL105846.lang)}
if(__fsL105846.lang==="zh"||i18nApplying)return {__r:1,v:undefined};
i18nApplying=true;
try{i18nObserver.disconnect()}catch(e){}
}
function __fsc105863(__fsL105846){
try{var __fso105859=__fsc105858(__fsL105846);if(__fso105859&&(__fso105859.__r||__fso105859.__b||__fso105859.__c))return __fso105859;}finally{var __fso105861=__fsc105860(__fsL105846);if(__fso105861&&(__fso105861.__r||__fso105861.__b||__fso105861.__c))return __fso105861;}
}
function applyUiLang(){var __fsL105846={__this:this,__args:arguments};var __hs=[__fsc105862,__fsc105863];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105846);if(__o&&__o.__r)return __o.v}}
var i18nObsT=null;
var i18nObserver=new MutationObserver(function(muts){
 if((S.uiLang||"zh")==="zh"||i18nApplying)return;
 var onlyClock=muts.every(function(m){
  var el=m.target.nodeType===1?m.target:m.target.parentElement;
  return el&&el.closest&&el.closest("#clock,#toast")});
 if(onlyClock)return;
 if(i18nObsT)return;i18nObsT=1;
 queueMicrotask(function(){i18nObsT=null;
  if((S.uiLang||"zh")!=="zh")applyUiLang()})});
i18nObserver.observe(document.body,{childList:true,subtree:true,
 characterData:true});
/* ---------- 设置悬停说明 tooltip：自动生成 + 手工词典覆盖 ----------
   覆盖所有按钮/开关/设置项；只在悬停(450ms)/长按(420ms)/键盘焦点时出现，
   不往界面堆文字。长按早于菜单置顶600ms与抖动800ms，继续按住原机制接管。 */
function __fsc105866(__fsL105864){
__fsL105864.text=(__fsL105864.lg==="zh"||__fsL105864.lg==="tw")?__fsL105864.__up.zhSwitch(__fsL105864.base,__fsL105864.scope):__fsL105864.t.sw(__fsL105864.base,__fsL105864.scope);
}
function __fsc105868(__fsL105864){
__fsL105864.text=__fsL105864.t.sel(__fsL105864.base,__fsL105864.scope);
}
function __fsc105870(__fsL105864){
__fsL105864.text=__fsL105864.t.rng(__fsL105864.base,__fsL105864.scope);
}
function __fsc105872(__fsL105864){
__fsL105864.text=__fsL105864.t.col(__fsL105864.base);
}
function __fsc105874(__fsL105864){
__fsL105864.text=__fsL105864.t.dat(__fsL105864.base,__fsL105864.scope);
}
function __fsc105876(__fsL105864){
if(__fsL105864.type==="file")__fsL105864.text=__fsL105864.t.file(__fsL105864.base);
  else if(__fsL105864.type==="password")__fsL105864.text=__fsL105864.t.pwd(__fsL105864.base);
  else if(__fsL105864.type==="search")__fsL105864.text=__fsL105864.t.search(__fsL105864.base);
  else if(__fsL105864.type==="radio")__fsL105864.text=__fsL105864.t.radio(__fsL105864.base,__fsL105864.scope);
  else if(__fsL105864.ctrl.tagName==="INPUT"||__fsL105864.ctrl.tagName==="TEXTAREA")__fsL105864.text=__fsL105864.t.inp(__fsL105864.base,__fsL105864.scope);
  else if(__fsL105864.ctrl.getAttribute("data-act")==="go"||
   (__fsL105864.ctrl.closest&&__fsL105864.ctrl.closest(".tabs,.cx-tabs,#nav,.fold-rail,[role=tablist]")))
   __fsL105864.text=__fsL105864.t.tab(__fsL105864.base);
  else{__fsL105864.zb=(__fsL105864.__up.zhBtn(__fsL105864.zhBase,__fsL105864.scope)); /* 动词语法按中文标签判，全语言生效 */
   if(__fsL105864.zb)__fsL105864.text=(__fsL105864.lg==="zh")?__fsL105864.zb:(__fsL105864.lg==="tw"?__fsL105864.__up.trZh(__fsL105864.zb,null):__fsL105864.t.btn(__fsL105864.base,__fsL105864.scope));
   else{__fsL105864.text=__fsL105864.t.btn(__fsL105864.base,__fsL105864.scope);__fsL105864.generic=true}}
}
function __fsc105878(__fsL105864){
if(__fsL105864.type==="date"||__fsL105864.type==="time"||__fsL105864.type==="datetime-local"){var __fso105875=__fsc105874(__fsL105864);if(__fso105875&&(__fso105875.__r||__fso105875.__b||__fso105875.__c))return __fso105875;}else{var __fso105877=__fsc105876(__fsL105864);if(__fso105877&&(__fso105877.__r||__fso105877.__b||__fso105877.__c))return __fso105877;}
}
function __fsc105880(__fsL105864){
if(__fsL105864.type==="color"){var __fso105873=__fsc105872(__fsL105864);if(__fso105873&&(__fso105873.__r||__fso105873.__b||__fso105873.__c))return __fso105873;}else{var __fso105879=__fsc105878(__fsL105864);if(__fso105879&&(__fso105879.__r||__fso105879.__b||__fso105879.__c))return __fso105879;}
}
function __fsc105882(__fsL105864){
if(__fsL105864.type==="range"){var __fso105871=__fsc105870(__fsL105864);if(__fso105871&&(__fso105871.__r||__fso105871.__b||__fso105871.__c))return __fso105871;}else{var __fso105881=__fsc105880(__fsL105864);if(__fso105881&&(__fso105881.__r||__fso105881.__b||__fso105881.__c))return __fso105881;}
}
function __fsc105884(__fsL105864){
if(__fsL105864.ctrl.tagName==="SELECT"){var __fso105869=__fsc105868(__fsL105864);if(__fso105869&&(__fso105869.__r||__fso105869.__b||__fso105869.__c))return __fso105869;}else{var __fso105883=__fsc105882(__fsL105864);if(__fso105883&&(__fso105883.__r||__fso105883.__b||__fso105883.__c))return __fso105883;}
}
function __fsc105886(__fsL105864){
__fsL105864.t=(__fsL105864.__up.TPL[__fsL105864.lg]||__fsL105864.__up.TPL.zh);__fsL105864.type=((__fsL105864.ctrl.getAttribute("type")||"").toLowerCase());
__fsL105864.isSwitch=(__fsL105864.ctrl.type==="checkbox"||__fsL105864.ctrl.getAttribute("role")==="switch");
if(__fsL105864.isSwitch){var __fso105867=__fsc105866(__fsL105864);if(__fso105867&&(__fso105867.__r||__fso105867.__b||__fso105867.__c))return __fso105867;}else{var __fso105885=__fsc105884(__fsL105864);if(__fso105885&&(__fso105885.__r||__fso105885.__b||__fso105885.__c))return __fso105885;}
}
function __fsc105888(__fsL105864){
__fsL105864.lg=(__fsL105864.__up.lang());__fsL105864.lab=(__fsL105864.__up.labelOf(__fsL105864.ctrl,__fsL105864.anchor));__fsL105864.scope=(__fsL105864.__up.scopeOf(__fsL105864.ctrl));
__fsL105864.base=(__fsL105864.lab.cur.replace(/（[^）]*）/g,"").trim()||__fsL105864.lab.cur);
__fsL105864.zhBase=(__fsL105864.lab.zh.replace(/（[^）]*）/g,"").trim()||__fsL105864.lab.zh);
__fsL105864.keys=(__fsL105864.__up.keysOf(__fsL105864.ctrl,__fsL105864.lab.zh));__fsL105864.i=__fsL105864.i;__fsL105864.text=__fsL105864.text;__fsL105864.tier=("C");__fsL105864.generic=(false);
__fsL105864.explicit=(__fsL105864.ctrl.getAttribute("data-tip")||(__fsL105864.anchor&&__fsL105864.anchor.getAttribute("data-tip")));
if(__fsL105864.explicit&&(__fsL105864.lg==="zh"||__fsL105864.lg==="tw")){__fsL105864.text=__fsL105864.__up.trZh(__fsL105864.__up.clean(__fsL105864.explicit),null);__fsL105864.tier="A"}
}
function __fsc105889(__fsL105864){
if(!__fsL105864.text)for(__fsL105864.i=0;__fsL105864.i<__fsL105864.keys.length;__fsL105864.i++)if(__fsL105864.__up.TIP_DICT[__fsL105864.keys[__fsL105864.i]]){
  __fsL105864.fixed=(__fsL105864.__up.TIP_DICT_I18N[__fsL105864.keys[__fsL105864.i]]&&__fsL105864.__up.TIP_DICT_I18N[__fsL105864.keys[__fsL105864.i]][__fsL105864.lg]);
  if(__fsL105864.lg!=="zh"&&__fsL105864.lg!=="tw"&&!__fsL105864.fixed)continue;
  __fsL105864.text=__fsL105864.fixed||__fsL105864.__up.trZh(__fsL105864.__up.TIP_DICT[__fsL105864.keys[__fsL105864.i]],__fsL105864.keys[__fsL105864.i]);__fsL105864.tier="A";
  if(__fsL105864.__up.GENERIC_LABELS[__fsL105864.zhBase]&&__fsL105864.scope&&(__fsL105864.lg==="zh"||__fsL105864.lg==="tw"))
   __fsL105864.text+=__fsL105864.__up.trZh("（影响："+__fsL105864.scope+"）",null);
  break}
}
function __fsc105890(__fsL105864){
if(!__fsL105864.text){ /* B：已有 title / 括号解释 / aria-label */
  __fsL105864.title=(__fsL105864.__up.clean(__fsL105864.__up.titleStash.get(__fsL105864.ctrl)||__fsL105864.ctrl.getAttribute("title")||""));
  if(__fsL105864.title&&__fsL105864.title!==__fsL105864.lab.cur&&__fsL105864.title.length>1){
   __fsL105864.text=(__fsL105864.lg!=="zh"&&/[\u4e00-\u9fff]/.test(__fsL105864.title))?__fsL105864.__up.trZh(__fsL105864.title,null):__fsL105864.title;__fsL105864.tier="B"}}
if(!__fsL105864.text&&(__fsL105864.lg==="zh"||__fsL105864.lg==="tw")){__fsL105864.paren=(__fsL105864.lab.zh.match(/（([^）]{4,})）/));
  if(__fsL105864.paren){__fsL105864.text=__fsL105864.__up.trZh(__fsL105864.zhBase+"："+__fsL105864.paren[1]+"。",null);__fsL105864.tier="B"}}
}
function __fsc105891(__fsL105864){
if(!__fsL105864.text){var __fso105887=__fsc105886(__fsL105864);if(__fso105887&&(__fso105887.__r||__fso105887.__b||__fso105887.__c))return __fso105887;}
__fsL105864.tt=(__fsL105864.__up.TPL[__fsL105864.lg]||__fsL105864.__up.TPL.zh);
}
function __fsc105892(__fsL105864){
if(__fsL105864.ctrl.type==="checkbox"||__fsL105864.ctrl.getAttribute("role")==="switch")
  __fsL105864.text+=__fsL105864.ctrl.checked||__fsL105864.ctrl.getAttribute("aria-checked")==="true"?__fsL105864.tt.on:__fsL105864.tt.off;
 else if(__fsL105864.ctrl.tagName==="SELECT"&&__fsL105864.ctrl.selectedOptions&&__fsL105864.ctrl.selectedOptions[0])
  __fsL105864.text+=__fsL105864.tt.cur(__fsL105864.__up.clean(__fsL105864.ctrl.selectedOptions[0].textContent));
 else if(__fsL105864.ctrl.type==="range")
  __fsL105864.text+=__fsL105864.tt.cur(__fsL105864.ctrl.value+(__fsL105864.ctrl.min!==""&&__fsL105864.ctrl.max!==""?"（"+__fsL105864.ctrl.min+"–"+__fsL105864.ctrl.max+"）":""));
if(__fsL105864.ctrl.disabled)__fsL105864.text+=__fsL105864.tt.dis;
if(!__fsL105864.base&&__fsL105864.tier==="C"){__fsL105864.generic=true; /* 无标签控件：用类型兜底并标 generic 待补词典 */
  __fsL105864.text=(__fsL105864.__up.TPL[__fsL105864.__up.lang()]||__fsL105864.__up.TPL.zh).sel(__fsL105864.__up.trZh("选项",null),__fsL105864.scope)+__fsL105864.text}
}
function __fsc105893(__fsL105864){
return {__r:1,v:({text:__fsL105864.__up.clean(__fsL105864.text),tier:__fsL105864.tier,generic:__fsL105864.generic,label:__fsL105864.lab.cur,zh:__fsL105864.lab.zh,scope:__fsL105864.scope,key:__fsL105864.keys[0]||""})};
}
function __fsd105865(Lup,__this,__args,ctrl,anchor){var __fsL105864={__up:Lup,__this:__this,__args:__args};__fsL105864.ctrl=ctrl;__fsL105864.anchor=anchor;var __hs=[__fsc105888,__fsc105889,__fsc105890,__fsc105891,__fsc105892,__fsc105893];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105864);if(__o&&__o.__r)return __o.v}}
function __fsc105895(__fsL105864){
__fsL105864.t=(__fsL105864.e.target);
if(!__fsL105864.t||!__fsL105864.t.closest||__fsL105864.t.closest(__fsL105864.__up.EXCL))return {__r:1,v:(null)};
__fsL105864.lab=(__fsL105864.t.closest("label.switch,label.f"));__fsL105864.ctrl=(__fsL105864.t.closest(__fsL105864.__up.SEL));
if(__fsL105864.lab&&(!__fsL105864.ctrl||__fsL105864.lab.contains(__fsL105864.ctrl)))
  __fsL105864.ctrl=__fsL105864.lab.querySelector("input,select,textarea,button")||__fsL105864.lab;
}
function __fsc105896(__fsL105864){
if(!__fsL105864.ctrl&&__fsL105864.e.clientX!=null){ /* disabled 控件不发事件，探针兜底 */
  __fsL105864.p=(document.elementFromPoint(__fsL105864.e.clientX,__fsL105864.e.clientY));
  if(__fsL105864.p&&__fsL105864.p!==__fsL105864.t&&__fsL105864.p.matches&&__fsL105864.p.matches(__fsL105864.__up.SEL)&&!__fsL105864.p.closest(__fsL105864.__up.EXCL))__fsL105864.ctrl=__fsL105864.p}
if(!__fsL105864.ctrl||(__fsL105864.ctrl.closest&&__fsL105864.ctrl.closest(__fsL105864.__up.EXCL)))return {__r:1,v:(null)};
__fsL105864.span=(__fsL105864.t.closest? __fsL105864.t.closest("label.f>span"):null);
__fsL105864.anchor=((__fsL105864.lab&&__fsL105864.lab.classList.contains("switch"))?__fsL105864.lab:(__fsL105864.span||__fsL105864.ctrl));
__fsL105864.r=(__fsL105864.anchor.getBoundingClientRect());
}
function __fsc105897(__fsL105864){
if(!__fsL105864.r.width&&!__fsL105864.r.height)return {__r:1,v:(null)};
return {__r:1,v:({anchor:__fsL105864.anchor,ctrl:__fsL105864.ctrl})};
}
function __fsd105894(Lup,__this,__args,e){var __fsL105864={__up:Lup,__this:__this,__args:__args};__fsL105864.e=e;var __hs=[__fsc105895,__fsc105896,__fsc105897];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105864);if(__o&&__o.__r)return __o.v}}
function __fsc105898(__fsL105864){
__fsL105864.clean=function clean(s){return String(s||"").replace(/\s+/g," ").trim()};
__fsL105864.lang=function lang(){return (typeof S!=="undefined"&&S.uiLang)||"zh"};
__fsL105864.origText=function origText(el){ /* 还原中文原文（切语言后查词典用） */
 var out="",w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n;
 while((n=w.nextNode()))out+=(typeof i18nOrig!=="undefined"&&i18nOrig.get(n))||n.nodeValue;
 return __fsL105864.clean(out)};
__fsL105864.headText=function headText(h){if(!h)return "";
 var out="";h.childNodes.forEach(function(n){
  if(n.nodeType===3)out+=n.nodeValue;
  else if(n.tagName!=="BUTTON")out+=n.textContent});
 return __fsL105864.clean(out)};
}
function __fsc105899(__fsL105864){
__fsL105864.scopeOf=function scopeOf(el){
 var m=el.closest(".modal");if(m){var h2=m.querySelector("h2");
  if(h2&&__fsL105864.headText(h2))return __fsL105864.headText(h2)}
 var card=el.closest(".card");
 if(card){var h3=card.querySelector("h3");if(h3&&__fsL105864.headText(h3))return __fsL105864.headText(h3)}
 var sec=el.closest(".sec-title");if(sec&&__fsL105864.headText(sec))return __fsL105864.headText(sec);
 if(typeof MODULE_VIEWS!=="undefined"&&typeof view!=="undefined"&&MODULE_VIEWS[view])
  return __fsL105864.trZh(MODULE_VIEWS[view],null); /* 模块名是中文常量，非中文时现译 */
 return ""};
}
function __fsc105900(__fsL105864){
__fsL105864.labelSrc=function labelSrc(ctrl,anchor){
 var lab=ctrl.closest?ctrl.closest("label.f,label.switch"):null;
 if(lab&&lab.classList.contains("f")){
  var sp=lab.querySelector("span");if(sp)return sp}
 if(lab)return lab;
 if(ctrl.tagName==="BUTTON"||ctrl.getAttribute("role")==="button")return ctrl;
 return null};
}
function __fsc105901(__fsL105864){
__fsL105864.labelOf=function labelOf(ctrl,anchor){
 var src=__fsL105864.labelSrc(ctrl,anchor),cur="",zh="";
 if(src){cur=__fsL105864.clean(src.textContent);zh=__fsL105864.origText(src)}
 if(!cur){cur=__fsL105864.clean(ctrl.getAttribute("aria-label")||ctrl.getAttribute("placeholder")||"");
  var ao=(typeof i18nAttrOrig!=="undefined"&&i18nAttrOrig.get(ctrl))||{};
  zh=__fsL105864.clean(ao["aria-label"]||ao.placeholder||cur)}
 if(!zh)zh=cur;
 var strip=function(x){return x.replace(/^[^\w\u4e00-\u9fff]+/,"").replace(/[▾▼]+$/,"").trim()};
 return{cur:strip(cur),zh:strip(zh)}};
}
function __fsc105902(__fsL105864){
__fsL105864.keysOf=function keysOf(ctrl,labelZh){
 var ks=[];
 if(ctrl.id)ks.push("#"+ctrl.id);
 var act=ctrl.getAttribute&&ctrl.getAttribute("data-act");
 if(act)ks.push("act:"+act+(ctrl.getAttribute("data-v")?"+"+ctrl.getAttribute("data-v"):""));
 if(labelZh)ks.push("label:"+labelZh.replace(/（[^）]*）/g,"").trim());
 return ks};
__fsL105864.trZh=function trZh(text,key){ /* 中文说明 -> 当前语言 */
 var lg=__fsL105864.lang();if(lg==="zh")return text;
 if(lg==="tw")return typeof toTraditional==="function"?toTraditional(text):text;
 var fixed=key&&__fsL105864.TIP_DICT_I18N[key]&&__fsL105864.TIP_DICT_I18N[key][lg];
 if(fixed)return fixed;
 return typeof translateText==="function"?translateText(text,lg):text};
}
function __fsc105903(__fsL105864){
__fsL105864.zhSwitch=function zhSwitch(l,s){ /* 开关语义语法（简/繁标签都认） */
 var m;
 if((m=l.match(/^(?:自动|自動)(.+)/)))return "开后自动"+m[1]+"，不用手动；关后需手动处理。";
 if((m=l.match(/^(?:显示|顯示)(.+)/)))return "开后显示"+m[1]+"；关后隐藏（不删数据）。";
 if((m=l.match(/^(?:允许|允許)(.+)/)))return "开后允许"+m[1]+"；关后禁止。";
 if((m=l.match(/^(?:启用|啟用|开启|開啟)(.+)/)))return "开后"+m[1]+"生效；关后停用。";
 return __fsL105864.TPL.zh.sw(l,s)};
__fsL105864.zhBtn=function zhBtn(l,s){
 var rules=[
  [/删除|^删$|移除/,"删除该项；删除后通常不能撤销，以弹窗确认说明为准。"],
  [/保存|确定保存/,"保存当前填写/修改"+(s?"到「"+s+"」":"")+"。"],
  [/新增|新建|添加/,"新增一条"+(s?"到「"+s+"」":"")+"，填完保存后生效。"],
  [/编辑|修改/,"打开编辑，改完保存后生效。"],
  [/查询|搜索|查找/,"按当前条件查询"+(s?"「"+s+"」":"")+"，不改数据。"],
  [/打印|补打/,"把当前单据/报表打到打印机。"],
  [/导出/,"把当前数据导出成文件保存/发送。"],
  [/导入/,"从文件导入数据，导入前先确认文件内容。"],
  [/恢复默认|重置/,"把当前这组设置恢复成默认，自定义改动会被清掉。"],
  [/清空/,"清掉当前列表/输入内容；是否影响已保存数据以弹窗确认说明为准。"],
  [/关闭|取消|返回/,"关闭/返回，不保存本次未确认的改动。"],
  [/查看|详情/,"打开查看详情，不改数据。"],
  [/确认|确定/,"确认执行当前操作"+(s?"（"+s+"）":"")+"。"],
  [/测试/,"发送一次测试，检查连接/打印/声音是否正常。"],
  [/同步/,"立即与云端/其他终端同步数据。"],
  [/备份/,"把当前数据备份一份，恢复时可用。"],
  [/发送/,"把当前内容发送出去。"],
  [/入库|出库|领料|调拨|盘点|退货|报损|月结/,"打开「"+l+"」办理，保存/确认后才记账。"],
  [/(表|单|管理|设置|模板|汇总|分析|排行|预警|记录|总览|流程图|中心|首页)$/,
   "打开「"+l+"」查看/办理，只切换页面，不改数据。"]];
 for(__fsL105864.i=(0);__fsL105864.i<rules.length;__fsL105864.i++)if(rules[__fsL105864.i][0].test(l))return rules[__fsL105864.i][1];
 return null};
__fsL105864.resolve=function resolve(ctrl,anchor){return __fsd105865(__fsL105864,this,arguments,ctrl,anchor)};
__fsL105864.ensureTip=function ensureTip(){
 if(__fsL105864.tip)return __fsL105864.tip;
 __fsL105864.tip=document.createElement("div");__fsL105864.tip.id="dscjTip";
 __fsL105864.tip.setAttribute("role","tooltip");__fsL105864.tip.setAttribute("data-no-i18n","");
 document.body.appendChild(__fsL105864.tip);return __fsL105864.tip};
__fsL105864.stripTitle=function stripTitle(el){
 [el].concat([].slice.call(el.querySelectorAll?el.querySelectorAll("[title]"):[]))
 .forEach(function(n){var v=n.getAttribute&&n.getAttribute("title");
  if(v){__fsL105864.titleStash.set(n,v);n.removeAttribute("title")}})};
__fsL105864.restoreTitle=function restoreTitle(el){
 if(!el)return;
 [el].concat([].slice.call(el.querySelectorAll?el.querySelectorAll("*"):[]))
 .forEach(function(n){var v=__fsL105864.titleStash.get(n);
  if(v&&!n.getAttribute("title"))n.setAttribute("title",v)})};
}
function __fsc105904(__fsL105864){
__fsL105864.show=function show(anchor,ctrl){
 var r=__fsL105864.resolve(ctrl,anchor);if(!r.text)return;
 __fsL105864.ensureTip();__fsL105864.tip.textContent=r.text;
 __fsL105864.curAnchor=anchor;__fsL105864.curCtrl=ctrl;
 var rect=anchor.getBoundingClientRect();
 __fsL105864.tip.classList.add("show");
 var w=__fsL105864.tip.offsetWidth,h=__fsL105864.tip.offsetHeight;
 var x=Math.max(8,Math.min(rect.left+rect.width/2-w/2,window.innerWidth-w-8));
 var y=rect.top-h-8;
 if(y<8)y=rect.bottom+8;
 if(y+h>window.innerHeight-8)y=Math.max(8,window.innerHeight-h-8);
 __fsL105864.tip.style.left=x+"px";__fsL105864.tip.style.top=y+"px";
 if(ctrl.setAttribute)ctrl.setAttribute("aria-describedby","dscjTip")};
__fsL105864.hide=function hide(){
 clearTimeout(__fsL105864.showT);clearTimeout(__fsL105864.hideT);__fsL105864.showT=__fsL105864.hideT=null;
 if(__fsL105864.tip)__fsL105864.tip.classList.remove("show");
 if(__fsL105864.curCtrl&&__fsL105864.curCtrl.removeAttribute)__fsL105864.curCtrl.removeAttribute("aria-describedby");
 if(__fsL105864.curAnchor)__fsL105864.lastHideAt=Date.now();
 __fsL105864.curAnchor=null;__fsL105864.curCtrl=null;__fsL105864.longShown=false};
__fsL105864.schedule=function schedule(anchor,ctrl,delay){
 clearTimeout(__fsL105864.showT);clearTimeout(__fsL105864.hideT);
 __fsL105864.stripTitle(ctrl);if(anchor!==ctrl)__fsL105864.stripTitle(anchor);
 __fsL105864.showT=setTimeout(function(){__fsL105864.show(anchor,ctrl)},delay)};
__fsL105864.findHit=function findHit(e){return __fsd105894(__fsL105864,this,arguments,e)};
__fsL105864.lpEnd=function lpEnd(e){
 if(!__fsL105864.lp||e.pointerId!==__fsL105864.lp.id)return;
 clearTimeout(__fsL105864.lp.timer);
 if(__fsL105864.longShown){__fsL105864.suppressClickUntil=Date.now()+350;
  var a=__fsL105864.lp.anchor,c=__fsL105864.lp.ctrl;
  __fsL105864.hideT=setTimeout(function(){__fsL105864.hide();__fsL105864.restoreTitle(c);__fsL105864.restoreTitle(a)},1600)}
 __fsL105864.lp=null};
}
function __fsc105905(__fsL105864){
if(window.__dscjTip)return {__r:1,v:undefined};
window.__dscjTip=1;
__fsL105864.TIP_DICT=({
 "label:允许负库存":"开后库存可卖成负数先记账、后补入库；关后库存不足时不能售卖/出库。影响库存与收银扣料。",
 "label:成本卡售出自动扣料":"开后菜品售出即按成本卡配方扣减原料库存；关后需手动出库扣料。",
 "label:盲盘":"开后盘点时不显示账面数量、盘完再对差异；关后盘点时能看到账面数。",
 "label:开启分账":"开后订单金额按分账规则拆给各方；关后全额进本店账户。",
 "label:支付自动最优核销优惠券":"开后结账自动挑最划算的可用券核销；关后需手动选券。",
 "label:自动加菜可减":"开后自动加的项目（如餐具/茶位）可手动减掉；关后不能减。",
 "label:断货自动沽清关联菜品":"开后原料断货时关联菜品自动标沽清停售；关后需手动沽清。",
 "label:接单自动打印":"开后新订单自动打到对应打印机；关后需手动补打。",
 "label:扫码自动开台":"开后客人扫桌码即自动开台；关后需店员确认开台。",
 "label:允许扫码加菜":"开后客人扫码可继续加菜；关后客人扫码不能加菜，需服务员点菜。",
 "label:启用市别价":"开后按市别（时段）价售卖；关后全天用基础价。",
 "label:到期自动停用":"到期后自动停用该项；标注“授权决定”时不能关。",
 "label:打开软件检查新版（只提示）":"开后启动软件时只检查并提示新版，不自动下载升级；点升级手动安装。",
 "label:结账后自动清台":"开后结账完成桌台自动恢复空闲；关后需手动清台。",
 "label:弹钱箱":"结账时是否自动弹出钱箱；关后需手动开钱箱。",
 "label:预订确认短信":"开后预订成功时给客人发确认短信（需短信服务已开通）；关后不发。",
 "label:启用":"开后该项生效参与营业；关后停用，但不删除已填内容。",
 "label:显示":"开后在对应界面显示该项；关后隐藏，不删数据。",
 "label:我已备份或不需要备份":"勾选表示确认已备份或放弃备份，之后才能继续覆盖/恢复类操作。",
 "label:我确认用这份备份覆盖本机数据":"勾选后恢复将用备份覆盖本机现有数据，覆盖后不能撤销。",
 "label:恢复默认":"把当前这组设置恢复成默认，自定义改动会被清掉。",
 "label:清空":"清掉当前列表/输入内容；是否影响已保存数据以弹窗确认说明为准。",
 "act:upgrade-open":"打开升级，检查并安装新版本；升级前建议先备份数据。",
 "#exitBtn":"退出登录回到登录页，不删数据。",
 "#bellBtn":"打开消息/通讯中心查看未读消息。",
 "#termTopBtn":"查看各点餐终端的在线状态。",
 "#ot-tableware":"开后开台按人数自动加餐具费；关后不自动加。",
 "act:lang-toggle":"切换界面语言（简体/繁體/英文/日文/韩文），整页文字随之切换。",
 "act:wait-open":"给客人取等位号并打印号码。",
 "label:快速键盘":"打开触摸快速键盘，方便触屏输入；再点关闭。",
 "#aiFab":"打开小助手，一步步引导操作。",
 "#gap-q-type":"选择要登记的记录类型（质检/留样/消毒/晨检）。",
 "#g3-fr-grade":"选择鲜品等级，影响定价与售卖标识。"
});
__fsL105864.TIP_DICT_I18N=({});
__fsL105864.GENERIC_LABELS=({"启用":1,"显示":1,"使用":1,"设置":1});
__fsL105864.SEL=("button,[role=button],input,select,textarea,label.switch,label.f,a[href]");
__fsL105864.EXCL=(".dish,.table-card,.gresults,#kb,#toast,#clock,#dscjTip,.tile-tools");
__fsL105864.tip=(null);__fsL105864.curAnchor=(null);__fsL105864.curCtrl=(null);__fsL105864.showT=(null);__fsL105864.hideT=(null);__fsL105864.lastHideAt=(0);
__fsL105864.suppressClickUntil=(0);__fsL105864.lp=(null);__fsL105864.longShown=(false);
__fsL105864.titleStash=(new WeakMap());
}
function __fsc105906(__fsL105864){
__fsL105864.TPL=({
 zh:{on:"当前：已开。",off:"当前：已关。",dis:"当前不可用。",
  sw:function(l,s){return "开后启用「"+l+"」，关后停用"+(s?"，影响「"+s+"」":"")+"。"},
  sel:function(l,s){return "从下拉里选「"+l+"」"+(s?"，影响「"+s+"」":"")+"。"},
  inp:function(l,s){return "填写「"+l+"」"+(s?"，供「"+s+"」使用":"")+"。"},
  btn:function(l,s){return "点击执行「"+l+"」"+(s?"（"+s+"）":"")+"。"},
  tab:function(l){return "打开「"+l+"」，只切换显示，不改数据。"},
  rng:function(l,s){return "拖动调整「"+l+"」"+(s?"，影响「"+s+"」":"")+"。"},
  col:function(l){return "点选「"+l+"」的颜色。"},
  dat:function(l,s){return "选择「"+l+"」的日期/时间"+(s?"，用于「"+s+"」":"")+"。"},
  file:function(l){return "选择要导入/上传的文件（"+l+"）。"},
  pwd:function(l){return "输入「"+l+"」，不会明文显示。"},
  search:function(l){return "输入关键词筛选"+(l?"「"+l+"」":"")+"，清空恢复全部。"},
  radio:function(l,s){return "选中「"+l+"」"+(s?"，用于「"+s+"」":"")+"。"},
  cur:function(v){return "当前："+v+"。"}},
 en:{on:"Currently on. ",off:"Currently off. ",dis:"Currently unavailable. ",
  sw:function(l,s){return "Turn on to enable \""+l+"\""+(s?" in "+s:"")+"; turn off to disable it. "},
  sel:function(l,s){return "Choose \""+l+"\" from the list"+(s?"; affects "+s:"")+". "},
  inp:function(l,s){return "Enter \""+l+"\""+(s?" for "+s:"")+". "},
  btn:function(l,s){return "Tap to run \""+l+"\""+(s?" ("+s+")":"")+". "},
  tab:function(l){return "Open \""+l+"\"; only switches the view, changes no data. "},
  rng:function(l,s){return "Drag to adjust \""+l+"\""+(s?"; affects "+s:"")+". "},
  col:function(l){return "Pick the color for \""+l+"\". "},
  dat:function(l,s){return "Pick the date/time for \""+l+"\""+(s?" in "+s:"")+". "},
  file:function(l){return "Choose a file to import/upload ("+l+"). "},
  pwd:function(l){return "Enter \""+l+"\"; it is not shown in plain text. "},
  search:function(l){return "Type to filter"+(l?" "+l:"")+"; clear to show all. "},
  radio:function(l,s){return "Select \""+l+"\""+(s?" for "+s:"")+". "},
  cur:function(v){return "Current: "+v+". "}},
 ja:{on:"現在：オン。",off:"現在：オフ。",dis:"現在利用できません。",
  sw:function(l,s){return "オンで「"+l+"」を有効化、オフで無効化"+(s?"（"+s+"に影響）":"")+"。"},
  sel:function(l,s){return "リストから「"+l+"」を選択"+(s?"（"+s+"に影響）":"")+"。"},
  inp:function(l,s){return "「"+l+"」を入力"+(s?"（"+s+"用）":"")+"。"},
  btn:function(l,s){return "タップで「"+l+"」を実行"+(s?"（"+s+"）":"")+"。"},
  tab:function(l){return "「"+l+"」を開く。表示切替のみでデータは変わりません。"},
  rng:function(l,s){return "ドラッグで「"+l+"」を調整"+(s?"（"+s+"に影響）":"")+"。"},
  col:function(l){return "「"+l+"」の色を選択。"},
  dat:function(l,s){return "「"+l+"」の日付/時刻を選択"+(s?"（"+s+"用）":"")+"。"},
  file:function(l){return "取り込むファイルを選択（"+l+"）。"},
  pwd:function(l){return "「"+l+"」を入力。平文表示されません。"},
  search:function(l){return "キーワードで絞り込み。空にすると全件表示。"},
  radio:function(l,s){return "「"+l+"」を選択"+(s?"（"+s+"用）":"")+"。"},
  cur:function(v){return "現在："+v+"。"}},
 ko:{on:"현재: 켜짐. ",off:"현재: 꺼짐. ",dis:"현재 사용할 수 없음. ",
  sw:function(l,s){return "켜면 \""+l+"\" 활성화, 끄면 비활성화"+(s?" ("+s+"에 영향)":"")+". "},
  sel:function(l,s){return "목록에서 \""+l+"\" 선택"+(s?" ("+s+"에 영향)":"")+". "},
  inp:function(l,s){return "\""+l+"\" 입력"+(s?" ("+s+"용)":"")+". "},
  btn:function(l,s){return "눌러서 \""+l+"\" 실행"+(s?" ("+s+")":"")+". "},
  tab:function(l){return "\""+l+"\" 열기. 화면만 전환되고 데이터는 바뀌지 않음. "},
  rng:function(l,s){return "드래그로 \""+l+"\" 조정"+(s?" ("+s+"에 영향)":"")+". "},
  col:function(l){return "\""+l+"\" 색상 선택. "},
  dat:function(l,s){return "\""+l+"\" 날짜/시간 선택"+(s?" ("+s+"용)":"")+". "},
  file:function(l){return "가져올 파일 선택 ("+l+"). "},
  pwd:function(l){return "\""+l+"\" 입력. 평문으로 표시되지 않음. "},
  search:function(l){return "키워드로 필터링. 비우면 전체 표시. "},
  radio:function(l,s){return "\""+l+"\" 선택"+(s?" ("+s+"용)":"")+". "},
  cur:function(v){return "현재: "+v+". "}}
});
document.addEventListener("pointerover",function(e){
 if(e.pointerType==="touch")return;
 var hit=__fsL105864.findHit(e);if(!hit)return;
 if(hit.anchor===__fsL105864.curAnchor)return;
 __fsL105864.schedule(hit.anchor,hit.ctrl,Date.now()-__fsL105864.lastHideAt<300?120:450)});
document.addEventListener("pointerout",function(e){
 if(!__fsL105864.curAnchor&&!__fsL105864.showT)return;
 var from=e.target&&e.target.closest?e.target.closest(__fsL105864.SEL+",label.switch,label.f"):null;
 if(from&&e.relatedTarget&&from.contains(e.relatedTarget))return;
 clearTimeout(__fsL105864.showT);__fsL105864.showT=null;
 __fsL105864.hideT=setTimeout(function(){var a=__fsL105864.curAnchor,c=__fsL105864.curCtrl;__fsL105864.hide();
  __fsL105864.restoreTitle(c);__fsL105864.restoreTitle(a)},80)});
}
function __fsc105907(__fsL105864){
document.addEventListener("pointerdown",function(e){
 var hit=__fsL105864.findHit(e);
 if(e.pointerType==="touch"||e.pointerType==="pen"){
  if(!hit)return;
  var type=(hit.ctrl.getAttribute("type")||"").toLowerCase();
  if(hit.ctrl.tagName==="TEXTAREA"||type==="text"||type==="password"||
     type==="search"||type==="tel"||type==="number")return; /* 文本框保留粘贴菜单 */
  __fsL105864.stripTitle(hit.ctrl);
  __fsL105864.lp={id:e.pointerId,x:e.clientX,y:e.clientY,anchor:hit.anchor,ctrl:hit.ctrl,
   timer:setTimeout(function(){__fsL105864.longShown=true;__fsL105864.show(hit.anchor,hit.ctrl)},420)};
 }else __fsL105864.hide()});
}
function __fsc105908(__fsL105864){
document.addEventListener("pointermove",function(e){
 if(__fsL105864.lp&&e.pointerId===__fsL105864.lp.id&&
    Math.abs(e.clientX-__fsL105864.lp.x)+Math.abs(e.clientY-__fsL105864.lp.y)>10){
  clearTimeout(__fsL105864.lp.timer);__fsL105864.lp=null;if(__fsL105864.longShown)__fsL105864.hide()}},{passive:true});
document.addEventListener("pointerup",__fsL105864.lpEnd);
document.addEventListener("pointercancel",__fsL105864.lpEnd);
document.addEventListener("click",function(e){
 if(Date.now()<__fsL105864.suppressClickUntil){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener("contextmenu",function(e){
 if(__fsL105864.longShown)e.preventDefault()});
document.addEventListener("focusin",function(e){
 var el=e.target;
 if(!el.matches||!el.matches(__fsL105864.SEL)||el.closest(__fsL105864.EXCL))return;
 var ok=false;try{ok=el.matches(":focus-visible")}catch(_e){}
 if(ok)__fsL105864.schedule(el,el,300)});
document.addEventListener("focusout",function(){__fsL105864.hide()});
document.addEventListener("keydown",function(e){
 if(e.key==="Escape")__fsL105864.hide()});
document.addEventListener("scroll",function(){__fsL105864.hide()},{capture:true,passive:true});
window.addEventListener("wheel",function(){__fsL105864.hide()},{passive:true});
window.addEventListener("resize",function(){__fsL105864.hide()});
}
function __fsc105909(__fsL105864){
new MutationObserver(function(){
 if(!__fsL105864.curAnchor)return;
 var pin=document.getElementById("menuPinPop");
 if(!__fsL105864.curAnchor.isConnected||document.body.classList.contains("jiggle-on")||
    (pin&&pin.classList.contains("show")))__fsL105864.hide();
}).observe(document.body,{childList:true,subtree:true,attributes:true,
 attributeFilter:["class"]});
window.__dscjTipResolve=function(el){return __fsL105864.resolve(el,el)};
window.__dscjTipShow=function(el){__fsL105864.stripTitle(el);__fsL105864.show(el,el)};
window.__dscjTipHide=__fsL105864.hide;
}
function __fsc105910(__fsL105864){
window.__dscjTipAudit=function(root){
 root=root||document;
 var seen=new Set(),rows=[];
 root.querySelectorAll(__fsL105864.SEL).forEach(function(el){
  if(el.closest(__fsL105864.EXCL))return;
  var lab=el.closest("label.switch,label.f");
  var ctrl=lab?(lab.querySelector("input,select,textarea,button")||lab):el;
  if(seen.has(ctrl))return;seen.add(ctrl);
  var r=ctrl.getBoundingClientRect();
  if(!r.width&&!r.height)return; /* 只审当前可见 */
  var res=__fsL105864.resolve(ctrl,lab&&lab.classList.contains("switch")?lab:ctrl);
  rows.push({label:res.label,zh:res.zh,scope:res.scope,key:res.key,
   tier:res.tier,generic:res.generic,text:res.text})});
 var tiers={A:0,B:0,C:0,D:0};
 rows.forEach(function(r){tiers[r.tier]++});
 return{view:(typeof view!=="undefined"?view:""),lang:__fsL105864.lang(),total:rows.length,
  tiers:tiers,
  uncovered:rows.filter(function(r){return r.tier==="D"}),
  generic:rows.filter(function(r){return r.generic}),
  tooLong:rows.filter(function(r){return r.text.length>90}),
  residualZh:__fsL105864.lang()==="zh"||__fsL105864.lang()==="tw"?[]:
   rows.filter(function(r){return /[\u4e00-\u9fff]/.test(r.text)}),
  rows:rows}};
}
(function (){var __fsL105864={__this:this,__args:arguments};var __hs=[__fsc105898,__fsc105899,__fsc105900,__fsc105901,__fsc105902,__fsc105903,__fsc105904,__fsc105905,__fsc105906,__fsc105907,__fsc105908,__fsc105909,__fsc105910];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL105864);if(__o&&__o.__r)return __o.v}})();

function __fsc4550(L){
L.b=(ensureBakery());
L.todayRes=(L.b.reservations.filter(function(r){
  return r.pickupDate===localToday()&&r.status!=="已取消"}));
L.waiting=(L.b.reservations.filter(function(r){
  return r.status==="待制作"||r.status==="制作中"||r.status==="待取货"}));
L.warn=(L.b.batches.filter(function(x){
  return bakeryExpireState(x)[0].indexOf("临期")===0
   ||bakeryExpireState(x)[0]==="已过期"}));
L.h=('<div class="sec-title"><b>烘焙中心</b></div>');
L.h+='<div class="kpi">'
  +'<div class="card"><div class="l">今日蛋糕预订</div><div class="v">'+L.todayRes.length+' 单</div></div>'
  +'<div class="card"><div class="l">待制作 / 待取货</div><div class="v">'+L.waiting.length+' 单</div></div>'
  +'<div class="card"><div class="l">现烤批次</div><div class="v">'+L.b.batches.length+' 批</div></div>'
  +'<div class="card"><div class="l">保质期预警</div><div class="v"'
  +(L.warn.length?' style="color:#c93b32"':"")+'>'+L.warn.length+' 批</div></div></div>';
}
function __fsc4551(L){
L.h+='<div class="card" id="bakeryCakeCard" style="border:2px solid var(--primary)">'
  +'<h3 style="font-size:19px">蛋糕预订（牌子 · 蜡烛 · 糖 · 冰）</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>客户姓名</span><input id="bk-customer" aria-label="客户姓名" placeholder="客户姓名"></label>'
  +'<label class="f"><span>客户电话</span><input id="bk-phone" type="tel" aria-label="客户电话" placeholder="手机号"></label>'
  +'<label class="f"><span>蛋糕</span><select id="bk-cake" aria-label="蛋糕">'
  +L.b.cakes.map(function(c){return '<option value="'+esc(c.name)+'">'
     +esc(c.name)+" · "+esc(c.sizes)+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>尺寸</span><select id="bk-size" aria-label="蛋糕尺寸">'
  +["6寸","8寸","10寸","12寸","双层"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>口味</span><select id="bk-flavor" aria-label="蛋糕口味">'
  +["原味奶油","芒果","草莓","巧克力","抹茶","榴莲","低糖"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>牌子文字（生日牌）</span><input id="bk-plaque" aria-label="牌子文字" placeholder="如 生日快乐"></label>'
  +'<label class="f"><span>蜡烛</span><select id="bk-candle" aria-label="蜡烛">'
  +["数字蜡烛","普通蜡烛 5 支","普通蜡烛 10 支","不要蜡烛"].map(function(x){
     return "<option>"+x+"</option>"}).join("")+'</select></label>'
  +'<label class="f"><span>糖包（包）</span><input id="bk-sugar" type="number" min="0" aria-label="糖包数量" value="'
  +L.b.accessories.sugar+'"></label>'
  +'<label class="f"><span>冰袋（个）</span><input id="bk-ice" type="number" min="0" aria-label="冰袋数量" value="'
  +L.b.accessories.ice+'"></label>'
  +'<label class="f"><span>取货日期</span><input id="bk-date" type="date" aria-label="取货日期" value="'
  +localToday()+'"></label>'
  +'<label class="f"><span>取货时间</span><input id="bk-time" type="time" aria-label="取货时间" value="17:00"></label>'
  +'<label class="f"><span>金额（元）</span><input id="bk-amount" type="number" min="0" aria-label="蛋糕金额" value="128"></label>'
   +'<label class="f"><span>订金已收（元）</span><input id="bk-deposit" type="number" min="0" aria-label="蛋糕订金" value="0"></label>'
  +'<label class="f"><span>备注</span><input id="bk-note" aria-label="蛋糕备注" placeholder="少糖 / 写字 / 配送"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="bakery-cake-add">新增蛋糕预订</button></div>'
  +(L.b.reservations.length?'<div style="margin-top:16px">'
    +L.b.reservations.slice().sort(function(a,c){
       return (a.pickupDate+a.pickupTime)<(c.pickupDate+c.pickupTime)?-1:1})
     .map(function(r){
      return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b>'+esc(r.cake)+' '+esc(r.size)+' · '+esc(r.flavor)+'</b>'
       +' <span class="badge '+(r.status==="已取货"?"b-free":r.status==="已取消"?"b-off":"b-busy")+'">'
       +esc(r.status)+'</span><br><span class="muted">'
       +esc(r.customer)+' '+esc(maskPhone(r.phone))+' · 取货 '+esc(r.pickupDate)+' '+esc(r.pickupTime)
       +' · '+money(r.amount)
       +(r.plaque?' · 牌子「'+esc(r.plaque)+'」':"")
       +' · 蜡烛 '+esc(r.candle)+' · 糖包 '+r.sugar+' · 冰袋 '+r.ice
       +(r.note?" · "+esc(r.note):"")
        +' · 订金 '+money(r.deposit||0)+' · 尾款 '+money(Math.max(0,(r.amount||0)-(r.deposit||0)))
        +(r.tailInCart?"（已入收银）":"")+'</span></span>'
        +(r.status!=="已取货"&&r.status!=="已取消"&&Math.max(0,(r.amount||0)-(r.deposit||0))>0&&!r.tailInCart
          ?'<button class="btn" data-mact="bakery-tail" data-id="'+r.id+'">尾款入收银</button>':"")
       +(r.status!=="已取货"&&r.status!=="已取消"
         ?'<button class="btn" data-act="bakery-cake-next" data-id="'+r.id+'">'
          +(r.status==="待制作"?"开始制作":r.status==="制作中"?"制作完成":"确认取货")
          +'</button><button class="mini red" data-act="bakery-cake-cancel" data-id="'
          +r.id+'">取消</button>':"")
       +'</div>'}).join("")+'</div>'
    :'<p class="muted">暂无蛋糕预订</p>')
  +'</div>';
L.h+='<div class="card" id="bakeryBakeCard"><h3 style="font-size:19px">现烤出炉 · 保质期</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>产品</span><input id="bk-bake-item" aria-label="现烤产品" placeholder="如 现烤吐司 / 牛角包"></label>'
  +'<label class="f"><span>数量</span><input id="bk-bake-qty" type="number" min="1" aria-label="出炉数量" value="20"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="bk-bake-days" type="number" min="0" step="0.5" aria-label="保质期天数" value="3"></label>'
  +'</div><div class="row"><button class="btn pri big" data-act="bakery-bake-add">现烤出炉登记</button>'
  +'<span class="muted">出炉时间按现在记，到期自动算，临期 6 小时预警。</span></div>'
  +(L.b.batches.length?'<div style="margin-top:16px">'
    +L.b.batches.slice().sort(function(a,c){
       return String(a.expireAt)<String(c.expireAt)?-1:1})
     .map(function(x){
      var st=bakeryExpireState(x);
      return '<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)">'
       +'<span class="grow"><b>'+esc(x.item)+' × '+x.qty+'</b> '
       +'<span class="badge '+st[1]+'">'+st[0]+'</span><br>'
       +'<span class="muted">出炉 '+esc(x.bakedAt)+' · 到期 '+esc(x.expireAt)
       +' · 保质期 '+x.shelfDays+' 天</span></span>'
       +(x.status!=="已售完"
         ?'<button class="btn" data-act="bakery-batch-sold" data-id="'+x.id+'">已售完</button>'
          +'<button class="mini red" data-act="bakery-batch-del" data-id="'+x.id+'">下架</button>'
         :"")
       +'</div>'}).join("")+'</div>'
    :'<p class="muted">暂无出炉批次，烤好一炉点上面登记。</p>')
  +'</div>';
}
function __fsc4552(L){
L.h+='<div class="card" id="bakerySliceCard"><h3 style="font-size:19px">切片称重</h3>'
  +'<div class="cols">'
  +'<label class="f"><span>产品</span><select id="bk-slice-item" aria-label="切片产品">'
  +L.b.cakes.map(function(c){return '<option value="'+esc(c.name)+'">'
     +esc(c.name)+"</option>"}).join("")
  +'<option>切片蛋糕</option><option>现烤吐司切片</option></select></label>'
  +'<label class="f"><span>单价（元/斤）</span><input id="bk-slice-price" type="number" min="0" step="0.1" aria-label="切片单价" value="68"></label>'
  +'<label class="f"><span>重量（斤）</span><input id="bk-slice-weight" type="number" min="0" step="0.05" aria-label="切片重量" value="0.5"></label>'
  +'<label class="f"><span>切片数</span><input id="bk-slice-count" type="number" min="1" aria-label="切片数" value="4"></label>'
  +'</div><div class="row">'
  +[0.5,1,1.5,2].map(function(w){
     return '<button class="btn" data-act="bakery-slice-weight" data-v="'+w+'">'+w+' 斤</button>'}).join("")
  +'<span class="grow"></span><span>称重金额 <b class="money" id="bk-slice-total" style="font-size:22px">'
  +money(34)+'</b></span></div>'
  +'<div class="row" style="margin-top:12px">'
  +'<button class="btn pri big" data-act="bakery-slice-add">切片称重加入收银</button>'
  +'<span class="muted">到烘焙收银结账</span></div></div>';
L.h+='<div class="card"><h3>蛋糕价目 · 保质期</h3>'
  +L.b.cakes.map(function(c){
     return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)">'
      +'<span class="grow"><b>'+esc(c.name)+'</b> <span class="muted">'+esc(c.sizes)
      +' · 保质期 '+c.shelfDays+' 天</span></span>'
      +'<span class="money">'+money(c.price)+' 起</span></div>'}).join("")
  +'<div class="cols" style="margin-top:14px">'
  +'<label class="f"><span>新蛋糕名</span><input id="bk-new-cake" aria-label="新蛋糕名" placeholder="如 榴莲千层"></label>'
  +'<label class="f"><span>规格价格</span><input id="bk-new-sizes" aria-label="新蛋糕规格" placeholder="6寸 168 / 8寸 208"></label>'
  +'<label class="f"><span>起价（元）</span><input id="bk-new-price" type="number" min="0" aria-label="新蛋糕起价" value="168"></label>'
  +'<label class="f"><span>保质期（天）</span><input id="bk-new-days" type="number" min="0" step="0.5" aria-label="新蛋糕保质期" value="2"></label></div>'
  +'<button class="btn" data-act="bakery-cake-menu-add">添加蛋糕到价目</button></div>';
return {__r:1,v:(L.h)}
}
function vBakery(){var L={__this:this,__args:arguments};var __hs=[__fsc4550,__fsc4551,__fsc4552];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
/* 桌台卡进入方式：默认双击进入（单击只选中），桌台设置可改单击进入 */
function tableClickMode(){return (S.settings&&S.settings.tableClickMode)==="single"?"single":"double"}
function enterTable(tb){
 if(!tb)return;selTableId=tb.id;expandedTableId="";lastTableClick={id:"",at:0};
 if(tb.locked||(tb.link&&tableById(tb.link)&&tableById(tb.link).locked)){
  toast(tb.name+" 已锁台，先点工具栏「锁台」解锁");render();return}
 if(tb.link){curTable=tb.link;render();return}
 if(tb.status==="busy"){curTable=tb.id;render()}
 else if(tb.status==="reserved"||todayResOfTable(tb.name).length)
  reservedInfoModal(tb,null);
 else openTableModal(tb)}
