document.addEventListener("click",function(e){
 if(langMenuOpen&&!(e.target.closest&&e.target.closest("#langBar"))){
  langMenuOpen=false;renderLangBar()}
 var el=e.target.closest("[data-act]");
 if(!el){if(!e.target.closest("#verPanel"))verClose();return}
 if(el.getAttribute("data-act")!=="ver-toggle"&&el.getAttribute("data-act")!=="ver-mode"
  &&!e.target.closest("#verPanel"))verClose();
 var act=el.getAttribute("data-act"),id=el.getAttribute("data-id"),ctx=el.getAttribute("data-ctx");
 /* 到期锁定：首页什么也点不开，只放行续费、直接升级、退出、关闭弹窗 */
 if(storeLocked()){
  var lockAllow={"upgrade-open":1,"upgrade-check":1,"upgrade-now":1,"upgrade-cancel":1,"upgrade-install-open":1,"upgrade-install-copy":1,"service":1,"hq-contact":1,"hq-copy":1,
   "close":1,"merchant-logout-confirm":1,"merchant-logout":1,
   "maint-exit":1,"app-minimize":1,"font-size-step":1,"dish-font-open":1,"dish-font-reset":1,"app-quit":1,"fab-restore":1};
  if(!lockAllow[act]&&!(act==="go"&&el.getAttribute("data-v")==="home")){
   toast(lockedMsg());return}}
 if(act==="add-dish"||act==="add-fast"||act==="add-pre"){playClickSound("dish");clickVibrate("dish")}
 else if(act!=="co-confirm"&&act!=="sound-test-dish"
  &&act!=="sound-test-pay"&&act!=="sound-test-click"){
  playClickSound("click");clickVibrate("click")}
 var t=curTable?tableById(curTable):null;
 var _gl=(typeof grpLockBlocked==="function")?grpLockBlocked(act):null;
 if(_gl){toast("总部已锁定"+GRP_LOCK_NAME[_gl]+"，本店不能改；请用集团账号登录或联系总部");return}
 switch(act){
 case "sms-checkout-toggle":case "sms-open":case "douyin-save":case "douyin-publish":case "douyin-activity":case "wechat-save":case "wechat-test":case "wechat-push":
 case "wecom-save":case "sms-marketing-send":case "sms-phone-add":case "sms-phone-del":case "sms-tpl-save":case "cust-add":case "cust-book":case "cust-follow":case "cust-sms":
 case "cust-black":case "cust-unblack":case "cust-reclaim":case "sms-recharge":case "sms-recharge-custom":case "sms-recharge-do":case "rfm-seg":case "rfm-coupon":
 case "rfm-coupon-do":case "rfm-sms":case "rfm-sms-do":case "wake-save":case "wake-coupon":case "wake-sms":case "sms-rec-search":case "sms-rec-clear":case "sm-switch":
 case "sm-target-save":case "sm-invite":case "sm-follow":case "sm-reclaim":case "sm-reclaim-do":
  handleCustSmsAct(act,el,id,ctx,t,e);break;
 case "soft-install":case "driver-run":case "driver-universal":case "driver-open":case "dev-tab":case "dev-save":case "dev-conn-test":case "dev-test":case "dns-save":
 case "dns-copy":case "dns-auto":case "ping-preset":case "ping-run":case "netdev-filter":case "netdev-add":case "netdev-del":case "netdev-test":case "netdev-check-all":
 case "ap-add":case "ap-edit":case "ap-edit-cancel":case "ap-del":case "ap-test":case "ap-refresh":
  handleDeviceAct(act,el,id,ctx,t,e);break;
 case "bulk-open":case "bulk-sel":case "bulk-do":case "clock-guard-ack":case "save-conflict-retry":case "save-conflict-export":case "save-conflict-reload":case "save-conflict-force":case "unlink":
 case "paid-clear":case "sent-add":case "invoice-channel-test":case "credit-repay":case "credit-repay-do":case "tp-preview":case "dayclose-settings-save":
 case "self-delivery-save":case "imp-refresh":case "imp-confirm":case "warehouse-add":case "warehouse-rename":case "warehouse-del":case "risk-scan":case "sign-settle":case "idle-invite":case "join-fab":case "join-again":
 case "join-submit":case "asset-sell":case "imp-tpl-save":case "imp-tpl-up":case "imp-tpl-down":case "cleanup-save":case "expiry-cfg-save":case "cleanup-now":
  handleMiscOpsAct(act,el,id,ctx,t,e);break;
 case "today-reset":case "data-range":case "data-filter":case "data-filter-clear":case "data-custom":case "data-report-export":case "rep-cat":case "rep-sub":case "rep-jump":
 case "rep-fav":case "memrep-level-rep":case "memrep-store-rep":case "rep-sort":case "rep-export":case "rep-print":case "rep-print-paper":case "rep-print-do":
 case "data-refresh":case "data-table":case "data-table-order":case "data-table-open":case "export-csv":case "daily-report":case "daily-print":case "today-print-pick":
 case "today-print-do":case "biz-report-print":case "biz-report-range-print":case "daily-lock":case "daily-unlock":case "finance-extra-save":case "memrep-range":
 case "memrep-level":case "inbound-export":case "inbound-doc-export":case "ledger-export-xlsx":case "cost-card":case "count-view":case "loss-export":case "loss-open":
 case "ledger-filter":case "ledger-more":case "recon-export":case "stkrep-range":case "ledger-export":case "biz-set-save":case "ana-range":case "today-biz-toggle":
  handleReportDataAct(act,el,id,ctx,t,e);break;
 case "clock-reset":case "sys-brand-save":case "waiter-add":case "waiter-cat":case "waiter-inc":case "waiter-dec":case "waiter-clear":case "waiter-submit":case "copy-text":
 case "ime-save":case "ime-open":case "boss-ask":case "boss-ask-send":case "boss-voice":case "method-add":case "method-del":case "handover":case "handover-print-only":
 case "handover-save":case "handover-undo":case "handover-force":case "handover-print":case "review-add":case "review-reply":case "people-tab":case "opening-open":
 case "opening-save":case "calc-key":case "calc-clear":case "calc-hist":case "calc-hist-clear":case "calc-copy":case "store-save":case "op-person":case "op-type":
 case "price-params-save":case "task-add":case "task-done":case "task-del":case "sales-target-save":case "boss-trial":case "boss-pay":case "boss-unlock":case "role-add":
 case "role-del":case "role-use":case "role-preview-exit":case "cx-popup-read":case "cx-popup-later":case "cx-popup-go":case "cx-catchup":case "demo-clear":
 case "demo-clear-do":case "formal-biz":case "formal-clear-do":case "formal-direct-do":case "demo-restore":case "demo-restore-do":case "full-reset":case "full-reset-do":
  handleStaffOpsAct(act,el,id,ctx,t,e);break;
 case "hero-reset":case "lp-emoji":case "lp-emoji-custom":case "lp-avatar-clear":case "lp-save":case "fab-restore":case "mini-jump":case "mini-save":case "mini-check":
 case "tbl-pick-open":case "tbl-pick-card":case "tbl-pick-ok":case "mini-icon-open":case "mini-icon-pick":case "mini-tutor-go":case "mini-tutor-prev":case "mini-tutor-next":
 case "custom-text-save":case "custom-text-reset":case "top-edit":case "top-reset":case "plan-save":case "plan-auto":case "plan-copy":case "tbl-field-up":
 case "tbl-field-down":case "glow-pick":case "island-mode":case "outfit-pick":case "tbl-layout":case "namebg-preset":case "namebg-reset":case "tbl-size-reset":
 case "tbl-font-reset":case "tbl-bg-mode":case "tbl-border-mode":case "tbl-bg-all":case "tbl-border-all":case "rp-logo-clear":case "rp-qr-clear":case "pack-add":
 case "pack-copy":case "pack-copy-text":case "pack-clear-closed":case "pack-edit-toggle":case "pack-toggle":case "pack-save":case "pack-del":
  handleDecorUiAct(act,el,id,ctx,t,e);break;
 case "go-back":case "nav":case "go":case "go-system":case "area":case "open-now":case "transfer-all":case "transfer-dish":case "transfer-dish-do":case "open-table":
 case "back-tables":case "move-table":case "move-to":case "clear-table":case "hold-table":case "hold-del":case "hold-resume":case "hold-checkout":case "go-caller":
 case "unsettled-go-biz":case "shift-reserve-open":case "shift-reserve-later":case "shift-reserve-save":case "transfer-open":case "transfer-save":case "transfer-sign":
 case "transfer-sign-do":case "transfer-shortage":case "transfer-shortage-do":case "transfer-undo":case "area-add":case "area-down":case "area-del":case "area-up":
 case "fd-table":case "fd-area":case "fd-freeonly":case "fd-sel-cancel":case "fd-book-sel":case "fd-walkin":case "fd-go":case "fd-new":case "fd-clear":case "fd-wait-pass":
 case "go-tq":case "go-people":case "start-biz":
  handleTableBizAct(act,el,id,ctx,t,e);break;
 case "apply-open":case "merchant-login":case "merchant-account":case "merchant-pass-save":case "merchant-logout-confirm":case "merchant-logout":case "apply-type":
 case "apply-submit":case "apply-status":case "cloud-login":case "cloud-logout":case "cloud-audit-load":case "apply-retry":case "apply-again":case "apply-del":
 case "group-tab":case "group-login":case "group-profile-save":case "group-store-add":case "group-store-enter":case "group-store-toggle":case "group-store-del":
 case "group-sync-save":case "cloud-backup-up":case "cloud-backup-restore":case "group-channel-save":case "cloud-lic-check":case "cloud-lic-unbind":
  handleCloudGroupAct(act,el,id,ctx,t,e);break;
 case "maint-open":case "maint-verify":case "maint-exit":case "remember-clear":case "login-profile":case "font-size-step":case "app-fullscreen":case "app-minimize":
 case "app-quit":case "app-quit-confirm":case "app-quit-force":case "ver":case "ver-toggle":case "ver-close":case "ver-mode":case "mode-change-cancel":
 case "mode-change-confirm":case "lite-mode":case "lite-format":case "danger-confirm":case "close":case "service":case "hq-contact":case "hq-copy":case "hq-qr-clear":
 case "account-logout":case "lang-toggle":case "ui-lang":case "pw-change":case "seg-run":case "seg-confirm":case "seg-copy-script":case "ui-font-reset":case "upgrade-open":
 case "upgrade-check":case "upgrade-install-open":case "upgrade-install-copy":case "upgrade-now":case "upgrade-cancel":case "backup-export":case "backup-mail-save":
 case "backup-mail-open":case "backup-mail-open-do":case "backup-mail-close":case "backup-mail-close-do":case "backup-mail-send":case "lic-activate":case "backup-import-do":
  handleSystemAct(act,el,id,ctx,t,e);break;
 case "dish-font-open":case "dish-font-reset":case "dish-pad-step":case "dish-more":case "dish-export":case "dish-template":case "dish-add":case "dish-edit":case "dish-save":
 case "dish-soldout":case "dish-del":case "dish-up":case "dish-down":case "dish-hover-preset":case "dish-hover-reset":
  handleDishAct(act,el,id);break;
 case "dl-open":case "dl-bind-save":case "dl-unbind":case "dl-self-open":case "dl-platform-open":case "dl-tab":case "dl-cat":case "dl-range":case "dl-order-open":
 case "dl-cart-add":case "dl-cart-del":case "dl-order-save":case "dl-accept":case "dl-ready":case "dl-delivered":case "dl-reject":case "dl-reject-save":case "dl-pickup":
 case "dl-pickup-save":case "dl-refund":case "dl-refund-save":case "dl-print":case "dl-dish-toggle":case "dl-dish-price":case "dl-dish-bind":case "dl-printer-save":
 case "dl-bind-add":case "dl-bind-del":case "dl-bind-auto":case "dl-fail-bind":case "dl-price-copy":case "dl-report-export":case "dl-report-print":
  handleDlAct(act,el,id);break;
 case "brand-admin-login":case "brand-admin-confirm":case "brand-admin-lock":case "brand-style":case "brand-save":case "brand-name-reset":case "brand-logo-clear":
 case "brand-archive-save":case "brand-archive-check":case "brand-archive-apply":case "brand-archive-export":case "brand-archive-del":
  handleBrandAct(act,el,id);break;
 case "wizard":case "wizard-step":case "wizard-done":case "ai-service":case "ai-ask":case "ai-send":case "assist-voice-type":case "assist-name-color":
 case "assist-rename-save":case "assist-voice-preview":case "assist-voice-save":case "ai-voice-input":case "assistant-guide":case "guide-go":case "call-num":
 case "call-scan-open":case "call-scan-go":case "call-scan-input-go":case "wait-open":case "wait-register":case "wait-print":case "wait-reprint-last":case "wait-reprint":
 case "wait-add":case "wait-call":case "wait-seat":case "wait-cancel":case "wiz-goto":case "wiz-prev":case "wiz-next":case "wiz-done":case "wiz-jump":case "assistant-animal":
 case "assistant-name-save":case "assistant-name-reset":case "call-identify":case "call-simulate":case "call-book":case "call-book-input":case "call-book-cancel":
 case "call-iface-save":case "call-miss":case "call-add":case "smart-speak":
  handleCallWaitAct(act,el,id,ctx,t,e);break;
 case "grp-sync-stores":case "grp-item-stores":case "grp-person-add":case "grp-people-search":case "grp-person-del":case "grp-person-disable":case "grp-region-add":case "grp-region-del":
 case "grp-brand-add":case "grp-brand-del":case "grp-publish-create":case "grp-publish-retry":case "grp-publish-cancel":case "grp-alert-save":case "grp-inspect-create":
 case "grp-inspect-rectify":case "grp-inspect-done":case "grp-settle-save":case "grp-settle-gen":case "grp-settle-void":case "grp-settle-approve":case "grp-settle-pay":
 case "grp-report-export":case "grp-report-print":
  handleGrpAct(act,el,id);break;

 case "table-people":case "table-people-step":case "table-people-do":case "table":case "table-click-mode":case "table-enter":case "table-mode":case "table-mode-cancel":
 case "table-pick":case "table-pick-cancel":case "table-split-do":case "table-checkout":case "table-clear-do":case "table-mode-ok":case "table-wait":case "table-batch":
 case "table-add":case "table-create":case "table-edit":case "table-save":case "table-del":case "table-del-do":
  handleTableAct(act,el,id,ctx,t,e);break;
 case "text-tpl":case "text-tpl-cat":case "text-tt-tab":case "text-tt-font":case "text-tt-style":case "text-tt-anim":case "text-tpl-size-reset":case "fold-toggle":
 case "fold-all":case "fold-none":case "mkt-extra-save":case "mkt-rules-save":case "mkt-export":case "mpg-all":case "mpg-none":case "mpg-invert":case "mpg-cat-all":
 case "mpg-cat-none":case "mpg-search-check":case "mpg-dishes-save":case "mt-tab":case "mt-sub":case "mt-cat":case "mt-font":case "mt-align":case "mt-animkind":case "mt-anim":
 case "mt-phrase":case "mt-bold":case "mt-italic":case "mt-flower":case "mt-tpl":case "mt-fav":case "global-go":case "pre-back":case "pre-clear":case "pre-draft-clear":
 case "pre-new-res":case "cal-quick":case "cal-day":case "cal-period":case "cal-slot":case "cal-new-at":case "cal-today":case "cal-prev":case "cal-next":case "scheme-add":case "scheme-toggle":
 case "scheme-save":case "scheme-del":
  handleMktDecorAct(act,el,id,ctx,t,e);break;
 case "decor-template":case "decor-tpl-fmt":case "decor-ftemplate":case "decor-slide":case "decor-comp-add":case "decor-comp-del":case "decor-comp-move":
 case "decor-colors-reset":case "decor-logo-clear":case "decor-save":case "decor-sync":case "decor-export":case "decor-page-add":case "decor-page-del":case "decor-page-copy":
 case "decor-comp-img-clear":case "decor-popup-img-clear":case "decor-float-img-clear":case "decor-bg-clear":case "decor-page-bg-clear":case "decor-tpl-copy":
 case "decor-mytemplate":case "decor-mytemplate-del":case "decor-link-copy":
  handleDecorAct(act,el,id);break;
 case "db-backup-now":case "db-restore-list":case "db-restore-do":case "db-open-folder":case "db-retention-save":case "db-base-save":case "db-base-test":case "db-brand-pick":
 case "db-brand-save":case "db-frame-build":case "db-json-build":case "db-frame-parse":case "db-dev-add":case "db-dev-del":
  handleDbAct(act,el,id);break;
 case "habit-prepay":case "habit-bell":case "habit-ticket-issue":case "habit-ticket-redeem":case "habit-tax":case "habit-tip":case "habit-split":case "gift":case "gift-list":
 case "retail-scan":case "retail-weigh":case "retail-bag":case "retail-heat":case "retail-price":case "retail-price-go":case "retail-reprint":case "verify-coupon":
 case "verify-coupon2":case "groupbuy-sell":case "theme-preset":case "theme-save":case "theme-reset":case "emoji-store":case "emoji-store-custom":case "emoji-module":
 case "emoji-module-custom":case "emoji-clear-all":case "tile-edit":case "tile-edit-home":case "tile-save":case "tile-reset":case "tile-size":case "tile-move":
 case "tile-icon":case "btile-size":case "btile-move":case "btile-icon":case "emoji-table-pick":case "emoji-table-save":case "theme-shape":case "theme-glass":
 case "theme-perf":case "theme-icon-shape":case "theme-suite":case "theme-suite-scope":case "theme-wallpaper":case "theme-bg-clear":case "preview-join":case "cardq-go":
 case "cardq-scan":case "cardq-gun-go":
  handleThemeUiAct(act,el,id,ctx,t,e);break;
 case "bakery-cake-add":case "bakery-cake-next":case "bakery-cake-cancel":case "bakery-bake-add":case "bakery-batch-sold":case "bakery-batch-del":case "bakery-slice-weight":
 case "bakery-slice-add":case "bakery-cake-menu-add":case "supplier-add":case "supplier-del":case "cc-add-row":case "cc-del-row":case "cc-add-new":case "cc-save":
 case "cc-clear":case "cc-cat":case "cc-filter-btn":case "cc-export":case "supplier-open":case "supplier-save":case "issue-open":case "issue-row-add":case "issue-row-del":
 case "issue-save":case "semi-open":case "semi-row-add":case "semi-row-del":case "semi-save":
  handleBakeryCcAct(act,el,id,ctx,t,e);break;
 case "tq-jump":case "tq-jump-close":case "tq-save":case "tq-verify":case "tq-template":case "tq-size":case "tq-toggle":case "tq-area":case "tq-pick":case "tq-pick-all":
 case "tq-pick-none":case "tq-generate":case "tq-print":case "tq-print-back":case "tq-export":case "tq-member-toggle":case "tq-member-template":case "tq-member-save":
 case "tq-member-download":case "tq-member-print":
  handleTqAct(act,el,id);break;
 case "reserve-info":case "reserve-register":case "reserve":case "reserve-form-cancel":case "reserve-add-sms":case "reserve-add":case "reserve-trial":case "reserve-pay":
 case "reserve-unlock":case "reserve-sms":case "reserve-dupcheck":case "reserve-deposit":case "reserve-deposit-do":case "reserve-preorder":case "reserve-preorder-save":case "reserve-preorder-draft":
 case "reserve-invite":case "reserve-cfg-save":case "reserve-export":case "reserve-pick":case "reserve-busy-go":case "reserve-arrive":case "reserve-assign-arrive":
 case "reserve-cancel":case "reserve-noshow":case "reserve-del":
  handleReserveAct(act,el,id);break;
 case "split-to-card":case "return-dish":case "send-order":case "urge":case "return-reason-pick":case "return-new-do":case "return-reason-do":case "return-all-new-do":case "return-all-reason-do":case "return-list":
 case "return-all":case "checkout":case "co-cash":case "co-recalc":case "co-confirm":case "sup-auth-do":case "void-preview":case "recall":case "pass-num":case "done-num":
 case "checkout-params-save":case "co-join-member":case "co-join-cancel":
  handleCheckoutAct(act,el,id,ctx,t,e);break;
 case "mem-pick":case "mem-clear":case "mem-box-coupons":case "mem-box-points":case "mem-box-price":case "mem-scroll":case "mem-detail-tx":case "rc-inline-close":case "rc-mode":case "rc-tier":case "rc-promos-open":case "rc-promo-add":
 case "rc-ledger-open":case "rc-balance-open":case "rc-pick-member":case "banquet-add":case "banquet-cat":case "banquet-dish":case "banquet-qty":case "banquet-draft-clear":
 case "banquet-order":case "banquet-menu-apply":case "banquet-call-all":case "banquet-follow-add":
  handleRcMemAct(act,el,id,ctx,t,e);break;
 case "cat":case "cat-toggle":case "batch-recall":case "batch-release":case "recipe-add":case "recipe-del":case "cat-add":case "cat-rename":case "cat-up":case "cat-down":case "cat-combo":
 case "cat-add-dish":case "cat-del":case "soldout-open":case "soldout-toggle":case "soldout-qty":case "soldout-unlimited":case "soldout-cat":case "soldout-sched":
 case "soldout-cat-sched":case "soldout-sched-clear":case "sold-pick-cat":case "sold-pick-all":case "sold-pick-none":case "sold-pick-batch":case "batch-price":case "batch-price-do":case "batch-soldout":case "type-add":case "type-edit":case "type-save":
 case "type-del":case "market-add":case "market-del":case "market-save":case "cat-mode":case "cat-wander":
  handleCatStockAct(act,el,id,ctx,t,e);break;
 case "fast-cat":case "fast-search":case "fast-checkout":case "fast-pay":case "fast-hold":case "fast-clear":case "fast-cat-seed":case "fast-type":case "fast-note":
 case "fast-note-save":case "fast-quick-card":case "fast-quick-coupon":case "fast-call-open":case "fast-call-close":
  handleFastAct(act,el,id);break;
 case "search-dish":case "add-dish":case "add-fast":case "add-pre":case "spec-add":case "combo-reroll":case "combo-add":case "temp-dish":case "temp-dish-fast":
 case "temp-row-add":case "temp-row-del":case "temp-preset-add":case "temp-preset-del":case "temp-add":case "cart-toggle":case "cart-del":case "qty":case "note":
 case "note-chip":case "taste-add":case "taste-del":case "note-save":case "note-clear":case "item-qty":case "item-price":case "item-disc":case "item-edit-do":case "item-wait":
 case "item-call":case "item-slow":case "milk-spec":case "temp-settings-save":
  handleOrderDishAct(act,el,id,ctx,t,e);break;
 case "scale-auto":case "scale-zero":case "weigh-add":case "scale-save":case "scale-test":case "scale-test-zero":case "drawer-open":case "sound-record":
 case "sound-record-stop":case "sound-clear-custom":case "sound-save":case "sound-test-dish":case "sound-test-pay":case "sound-test-click":case "ticket-field-up":
 case "ticket-field-down":case "ticket-tab":case "ticket-test-print":case "receipt-save":case "receipt-preview":case "receipt-reset":
  handleReceiptDevAct(act,el,id,ctx,t,e);break;
 case "voice":case "voice-fast":case "voice-start":case "voice-close":case "voice-example":case "voice-text-add":case "voice-suggest":case "voice-clear":
 case "voice-draft-qty":case "voice-draft-del":case "voice-confirm":case "voice-confirm-send":case "voice-type-pick":case "voice-rec-start":case "voice-rec-stop":
 case "voice-rec-play":case "voice-rec-active":case "voice-rec-del":case "voice-save":case "voice-call-preview":case "voice-preview":
  handleVoiceAct(act,el,id,ctx);break;
 case "print-query":case "print-bill":case "print-guest":case "print-consume":case "print-guest-do":case "print-now":case "print-retry":case "print-cancel":
 case "print-queue-go":case "print-rec-filter":case "print-rec-view":case "print-rec-reprint":case "print-rec-del":case "print-rec-clear":case "print-rec-export":
 case "print-fault-modal-close":case "print-alert-close":case "print-fault-alert-save":case "print-agent-save":case "print-agent-test":case "print-agent-token-copy":case "print-agent-token-refresh":case "print-settings-save":
  handlePrintAct(act,el,id,t);break;
 case "pay-method":case "pay-add":case "pay-add-custom":case "pay-up":case "pay-down":case "pay-edit":case "pay-edit-save":case "pay-del":case "pay-save":
 case "pay-gateway-save":case "pay-recon-run":case "pay-gateway-test":case "pay-auth-submit":case "pay-qr-create":case "pay-query-now":case "pay-panel-cancel":case "prepaid-acct-add":case "prepaid-acct-refund":case "prepaid-acct-refund-do":
  handlePayAct(act,el,id);break;
 case "coupon-scan-cam":case "coupon-scan-gun":case "coupon-scan-close":case "coupon-scan-go":case "coupon-confirm":case "coupon-add":case "coupon-copy":
 case "coupon-copy-text":case "coupon-copy-cancel":case "coupon-edit":case "coupon-del":case "coupon-toggle":case "coupon-restock":case "coupon-issue":case "coupon-issue-level":
 case "coupon-issue-level-do":case "coupon-issue-target":case "coupon-issue-target-do":case "coupon-qr":case "coupon-poster-print":case "coupon-pack-issue":
 case "coupon-points-exchange":case "coupon-stamp-exchange":case "coupon-buy":case "coupon-grab":case "coupon-inflate":case "coupon-gift-blast":case "coupon-log-export":
 case "coupon-expire-sms":case "coupon-transfer":case "coupon-focus":case "coupon-import-template":case "coupon-import-template-xlsx":case "coupon-phones-template":
 case "coupon-phones-template-xlsx":
  handleCouponAct(act,el,id);break;
 /* 账单 */
 case "bill-filter":case "bill-range":case "bill-more":case "bill-all":case "bill-detail":case "bill-invoice":case "bill-invoice-issue":case "bill-invoice-red":
 case "bill-reprint":case "bill-return-dish":case "bill-void":case "bill-void-part":case "bill-void-all":case "bill-refund":case "bill-reverse-code":
 case "bill-reverse-auth-do":case "bill-reverse-reason-pick":case "bill-reverse-reason-do":case "bill-reverse-table-pick":case "bill-reverse":
  handleBillAct(act,el,id);break;
 /* 挂单 */
 /* 叫号 */
 /* 数据 */
/* 营销活动全套 */
 case "promo-focus":case "promo-new-reset":case "promo-add":case "promo-toggle":case "promo-del":case "promo-edit":case "promo-copy":case "promo-copy-text":case "promo-tpl":
 case "promo-tpl-fill":case "promo-filter-cat":case "promo-filter-status":case "promo-action":case "promo-action-do":case "promo-plan":case "promo-poster":case "promo-poster-copy":
  handlePromoAct(act,el,id);break;


 case "level-save":case "level-add":case "level-del":case "level-apply-all":case "level-apply-all-do":case "ba-pick-member":case "ba-mode":case "ba-quick":case "ba-zero":
 case "ba-reason":case "birthday-coupon":case "birthday-search":case "birthday-today":case "birthday-export":case "birthday-print":case "birthday-coupon-all":
 case "birthday-sms-all":case "invite-create":case "invite-copy":case "invite-download":case "invite-sms":case "points-rule-toggle":case "points-rule-save":
 case "points-gift-add":case "points-gift-del":case "points-expire-clean":case "card-use":case "card-toggle":case "card-del":case "card-transfer":case "card-transfer-do":
 case "card-refund":case "card-renew":case "level-downgrade-check":
  handleCardLevelAct(act,el,id,ctx,t,e);break;
 case "mp-focus":case "mp-edit":case "mp-edit-cancel":case "mp-copy":case "mp-copy-text":case "mp-add":case "mp-toggle":case "mp-del":case "mp-issue":case "mp-signin-do":
 case "mp-draw-do":case "mp-group-add":case "mp-group-save":case "mp-group-del":case "mp-group-dishes":case "mp-group-copy":case "mp-group-preview":
  handleMpAct(act,el,id);break;
 case "member-search":case "member-search-clear":case "member-page":case "member-add":case "member-detail":case "member-detail-save":case "member-blacklist":case "member-del":
 case "member-del-do":case "member-card":case "member-pass":case "member-pass-code":case "member-pass-do":case "member-card-status":case "member-card-bind":
 case "member-card-bind-do":case "member-card-manual":case "member-card-replace":case "member-card-reissue":case "member-recharge":case "member-recharge-do":case "member-recharge-pick":
 case "member-balance-pick":case "member-balance-adjust":case "member-balance-adjust-do":case "member-points":case "member-points-do":case "member-points-adjust":
 case "member-points-adjust-do":case "member-coupons":case "member-coupon-del":case "member-coupon-del-do":case "member-coupon-issue":case "member-coupon-pack":
 case "member-coupon-one":case "member-coupon-one-do":case "member-batch-coupon":case "member-batch-coupon-do":case "member-price-save":case "member-price-batch":
 case "member-sms-one":case "member-sms-one-do":case "member-sms-send":case "member-import-template":case "member-report-export":case "member-report-print":
 case "member-rule-save":case "member-import-template-xlsx":
  handleMemberAct(act,el,id);break;

 /* 库存全套 */
 case "stock-filter":case "stock-cat":case "stock-cat-filter":case "stock-move":case "stock-move-do":case "stock-loss":case "stock-loss-do":case "stock-edit":
 case "stock-edit-do":case "stock-del":case "stock-add":case "stock-close-undo":case "stock-tab":case "stock-add-open":case "stock-batches":case "stock-close-do":
 case "stock-close-export":case "stock-rules-save":case "stock-report-export":case "stock-report-print":case "stock-export":case "stock-template":case "stock-template-xlsx":
  handleStockAct(act,el,id);break;
 case "cnt-quick":case "cnt-new-toggle":case "cnt-create":case "cnt-open":case "cnt-fill-book":case "cnt-save-draft":case "cnt-submit":case "cnt-approve":
 case "cnt-back-draft":case "cnt-void":case "cnt-del":case "cnt-recount-toggle":case "cnt-recount-apply":case "cnt-export":case "cnt-print":case "cnt-cycle-save":
 case "cnt-rec-search":case "cnt-scan":case "count-scan":
  handleCntAct(act,el,id);break;
 case "stk-sbi-open":case "stk-sbi-draft":case "stk-sbi-new":case "stk-sbi-post":case "stk-sbi-submit":case "stk-sbi-edit":case "stk-sbi-edit-save":case "stk-sbi-approve":
 case "stk-sbi-reverse":case "stk-scan-go":case "stk-scan-in":case "stk-period-save":case "stk-period-close":case "stk-period-reopen":case "stk-dept-add":case "stk-dept-save":
 case "stk-dept-del":case "stk-cat-pick":case "stk-cat-add":case "stk-cat-rename":case "stk-cat-del":case "stk-cat-up":case "stk-cat-down":case "stk-item-enable":
 case "stk-acct-save":case "stk-export-xlsx":
  handleStkAct(act,el,id);break;
 case "po-gen":case "po-add":case "po-receive":case "po-del":case "po-edit":case "po-edit-save":case "po-open":case "po-compare-order":case "po-row-add":case "po-row-del":case "po-save":case "po-receive-open":
 case "po-receive-do":case "po-return-open":case "po-return-do":case "po-cancel":case "po-pay":case "po-pay-do":case "po-refund-settle":case "po-approve":case "po-reject":
  handlePoAct(act,el,id);break;
 default:
   if(act.indexOf("gap-")===0){gapAct(act,el,id);break}
   if(act.indexOf("stk2-")===0){stk2Act(act,el,id);break}
   if(act.indexOf("mini2-")===0){mini2Act(act,el,id);break}
   break;
 case "printer-add":case "printer-scan":case "printer-search":case "printer-search-usb":case "printer-search-bt":case "printer-driver":case "printer-driver-save":
 case "printer-fix":case "printer-assign":case "printer-edit":case "printer-edit-save":case "printer-edit-reset":case "printer-toggle":case "printer-del":case "printer-test":
 case "printer-area":case "printer-area-all":case "printer-bind-usb":case "printer-bind-bt":case "printer-bind-serial":
  handlePrinterAct(act,el,id);break;
 /* 工具模块 */
 case "tool-open":case "tool-back":case "tool-shot":case "tool-shot-region":case "tool-shot-del":case "tool-shot-folder":case "tool-shot-copy":case "tool-remote-copy":
 case "tool-ip-pick":case "tool-ip-save":case "tool-open-url":case "tool-net-run":case "tool-net-custom":case "tool-net-copy":case "tool-qr-preset":case "tool-qr-make":
 case "tool-qr-copy":case "tool-qr-download":case "tool-bar-make":case "tool-bar-print":case "tool-bar-print-back":case "tool-bar-print-send":case "tool-bar-download":
 case "tool-note-new":case "tool-note-open":case "tool-note-save":case "tool-note-print":case "tool-note-print-back":case "tool-note-print-send":case "tool-note-copy":
 case "tool-note-export":case "tool-note-del":case "tool-note-del-do":case "tool-link-add":case "tool-link-copy":case "tool-link-del":case "tool-disk-refresh":
 case "tool-sys-copy":case "tool-cache-clear":case "tool-log-kind":case "tool-log-txt":case "tool-log-csv":case "tool-log-copy":case "tool-wx-query":
  handleToolAct(act,el,id);break;
 /* 工具：网络测试 / 二维码 / 条码 / 记事本 / 常用网址 / 系统信息 / 清理缓存 / 日志导出 / 天气 */
 /* 店面设置 */
 /* 桌码：小程序模块里选模板批量生成 */
 case "relay-publish":case "relay-codes":case "sync-now":case "term-filter":case "term-search":case "term-search-clear":case "term-monitor":case "term-refresh":
 case "term-detail":case "term-table":case "term-remind":case "term-toggle":case "sim-scan":case "sim-waiter":case "sim-reserve":case "dvr-save":case "dvr-add":
 case "dvr-pick":case "dvr-del":case "dvr-grid":case "dvr-big":case "dvr-playback":case "dvr-test":case "camera-save":case "camera-add":case "camera-pick":case "camera-del":
 case "camera-live":case "camera-playback":case "camera-snapshot":case "net-type":case "net-real-run":case "ip-test":case "ip-public":case "ip-conflict-check":
 case "ip-conflict-fix":
  handleMonitorNetAct(act,el,id,ctx,t,e);break;
 /* 系统设置 */
 case "monitor-layout":case "monitor-fullscreen":case "monitor-pick":case "monitor-add":case "monitor-save":case "monitor-test":case "monitor-scan":case "monitor-live":case "monitor-playback":case "monitor-snapshot":case "monitor-record":case "monitor-record-stop":case "monitor-intercom":case "monitor-intercom-stop":case "monitor-alarm":case "monitor-page":
  handleMonitorAct(act,el,id);break;
 case "res-tbl-bg-all":case "res-tbl-border-all":case "res-tbl-bg-mode":case "res-tbl-border-mode":case "res-tbl-layout":case "res-tbl-size-reset":case "res-island-mode":
 case "res-tbl-field-up":case "res-tbl-field-down":case "res-tbl-sync-custom":case "res-tbl-reset":case "res-groupby":case "res-check":case "res-guest-arrive":
 case "res-detail":case "res-custfile":case "res-history":case "res-edit-time":case "res-edit-time-save":case "res-move-table":case "res-move-save":case "res-group":
 case "res-jump":case "res-status":case "res-alldates":case "res-rep-range":case "res-rep-query":case "res-rep-reset":case "res-rep-export":case "res-rep-detail-export":
 case "res-rep-print":case "res-deep-dup":case "res-auto-assign":case "res-flow-gen":case "res-flow-next":case "res-idle-invite-all":case "res-far-task":case "res-reclaim2":
 case "res-wait-add":case "res-wait-del":case "res-wait-promote":case "res-reschedule":case "res-reschedule-do":case "res-deposit-refund":case "res-deposit-refund-do":case "res-contract":case "res-contract-dl":
  handleResAct(act,el,id);break;




 }
 /* 新建/新增/保存类操作立刻落盘，刷新不丢，不等延迟保存 */
 if(/-(add|save|new|batch)$/.test(act)||act==="promo-tpl"
  ||act==="promo-plan"||act==="promo-copy")flushSave();
});
/* 拖动滑杆防闪：拖动中只改单个CSS变量(rAF合并、值没变不写)，
   不跑全量applyTheme(几十个变量+body属性+背景图重设会全界面闪)；
   字号滑杆拖动中只预览、松手(change)才全界面生效一次 */
var _liveVars={},_liveRaf=0;
function themeLiveVar(k,v){if(_liveVars[k]===v&&document.documentElement.style.getPropertyValue(k)===v)return;_liveVars[k]=v;
 if(_liveRaf)return;_liveRaf=requestAnimationFrame(function(){_liveRaf=0;
  var r=document.documentElement.style;
  for(var kk in _liveVars){if(r.getPropertyValue(kk)!==_liveVars[kk])
   r.setProperty(kk,_liveVars[kk])}})}
function fontDragPreview(v){var a=document.getElementById("uiFontPreview");
 if(a)a.style.fontSize=v+"px";
 var b=document.getElementById("thFontPreview");
 if(b)b.style.fontSize=(v*1.15)+"px"}
