/* ==========================================================================
   LifeDesk — Bilingual Internationalization (English / Bangla) (js/i18n.js)
   ========================================================================== */

(function (LifeDesk) {
  'use strict';

  const DICT = {
    en: {
      // Navigation & Topbar
      nav_group_workspace: 'Workspace',
      nav_group_life: 'Life & Planning',
      nav_group_utils: 'Daily Utilities',
      nav_dashboard: 'Dashboard',
      nav_tasks: 'Tasks',
      nav_notes: 'Notes',
      nav_expense: 'Expenses & Ledger',
      nav_calculators: 'Calculators',
      nav_shopping: 'Shopping List',
      nav_journal: 'Daily Journal',
      nav_focus: 'Focus & Habits',
      nav_text_security: 'Text & Security',
      nav_image_tools: 'Image Tools',
      nav_settings: 'Settings & Backup',
      search_placeholder: 'Quick search tasks, notes, tools... (Ctrl+K)',

      // Dashboard
      dash_pill: 'Personal Command Center',
      dash_subline:
        'Organize your day, track daily income & expenses, journal reflections, and run everyday utilities — all privately stored in your browser.',
      dash_kpi_tasks: 'Pending Tasks',
      dash_kpi_finance: 'Monthly Income vs Expense',
      dash_kpi_notes: 'Total Notes',
      dash_kpi_life: 'Shopping & Journal',
      dash_quick_title: 'Quick-Access Modules',
      dash_quick_sub: 'Jump straight into any workspace tool',
      dash_activity_title: 'Recent Activity',
      dash_activity_sub: 'Latest updates across your workspace',
      dash_daily_rhythm: 'Daily Rhythm',
      dash_focus_title: 'Focus, Habits & Countdowns',
      dash_open_focus: 'Open Focus →',
      dash_empty_habits: 'No habits added yet',
      dash_empty_countdowns: 'No upcoming dates',
      backup_reminder_title: 'Back up your latest changes',
      backup_reminder_sub: 'Your workspace has changed since your last JSON backup.',
      backup_reminder_never: 'Keep a copy of your workspace by exporting a JSON backup.',
      backup_export_now: 'Export JSON Now',
      backup_remind_later: 'Remind Later',
      backup_exported: 'JSON backup exported.',

      // Helpful Empty States
      task_empty: 'No tasks yet. Add one to start organizing your day.',
      task_empty_cta: 'Add First Task',
      task_empty_filtered: 'No tasks match your current filters.',
      notes_empty: 'No notes yet. Create one to capture an idea or reminder.',
      notes_empty_cta: 'Create First Note',
      notes_empty_editor: 'Select a note from the list or create a new one.',
      notes_empty_filtered: 'No notes match your search.',
      expense_empty_cta: 'Add First Entry',
      debt_empty_cta: 'Add First Lent / Borrowed Entry',
      bill_empty_cta: 'Add First Monthly Bill',
      habit_empty: 'No habits yet. Add one to start building a streak.',
      habit_empty_cta: 'Add First Habit',
      countdown_empty: 'No important dates yet. Add an exam, due date, or milestone.',
      countdown_empty_cta: 'Add First Countdown',
      shopping_empty: 'Your shopping list is empty. Add an item to estimate costs.',
      shopping_empty_cta: 'Add First Item',
      shopping_empty_filtered: 'No items match your filter.',
      journal_empty: 'No journal reflections yet. Write your first entry.',
      journal_empty_cta: 'Write First Reflection',
      journal_empty_filtered: 'No journal entries match your search or mood filter.',

      // Module View Titles
      view_tasks_title: 'Task Manager',
      view_tasks_sub: 'Organize tasks with priorities, categories, deadlines, and progress tracking.',
      view_notes_title: 'Notes Manager',
      view_notes_sub: 'Create, pin, color-tag, and search notes with instant auto-save.',
      view_expense_title: 'Expenses & Daily Ledger',
      view_expense_sub: 'Track date-wise income & expense points, monthly budget, and past month summaries.',
      view_calculators_title: 'Smart Calculators',
      view_calculators_sub: 'Everyday precision calculators for age, percentages, BMI, date differences, and loan EMIs.',
      view_shopping_title: 'Shopping List',
      view_shopping_sub: 'Plan purchases, compare estimated vs purchased costs, and archive shopping trips.',
      view_journal_title: 'Daily Journal',
      view_journal_sub: 'Capture daily reflections, track moods, and search past entries.',
      view_focus_title: 'Focus & Habits',
      view_focus_sub: 'Stay consistent with Pomodoro focus sessions, daily habit streaks, important countdowns, and optional prayer times.',
      view_text_title: 'Text & Security Tools',
      view_text_sub: '100% client-side text analysis, formatting, password generation, QR codes, and unit conversion.',
      view_image_title: 'Image Tools',
      view_image_sub: 'Process images 100% locally in your browser using the HTML5 Canvas API — nothing is uploaded.',
      view_settings_title: 'Settings & Backup',
      view_settings_sub: 'Customize appearance, language, local storage backups, or reset your workspace.',

      // Expenses & Daily Ledger
      exp_currency: 'Currency',
      exp_month_income: 'This Month Income',
      exp_month_expense: 'This Month Expense',
      exp_month_balance: 'Net Balance (Selected Month)',
      exp_monthly_budget: 'Monthly Budget',
      exp_set_budget: 'Set Budget',
      exp_add_tx: 'Add Transaction',
      exp_type_expense: 'Expense',
      exp_type_income: 'Income',
      exp_desc_label: 'Description',
      exp_desc_placeholder: 'e.g., Groceries or Monthly Salary',
      exp_amount_label: 'Amount',
      exp_category_label: 'Category',
      exp_date_label: 'Date',
      exp_add_btn: 'Add Entry',
      exp_view_daily: 'Daily Ledger (Date-wise)',
      exp_view_flat: 'All Transactions',
      exp_search_placeholder: 'Search entries...',
      exp_filter_all: 'All Types',
      exp_filter_expense: 'Expenses',
      exp_filter_income: 'Income',
      exp_daily_income_pts: 'Income Points (+)',
      exp_daily_expense_pts: 'Expense Points (-)',
      exp_no_income_day: 'No income recorded on this date',
      exp_no_expense_day: 'No expenses recorded on this date',
      exp_day_net: 'Day Net',
      exp_empty: 'No entries yet. Record your first income or expense!',
      exp_empty_filtered: 'No entries match this month or filter.',

      // Everyday Finance
      finance_extra_title: 'Everyday Finance',
      finance_extra_sub: 'Keep track of money owed and monthly commitments.',
      debt_title: 'Lent / Borrowed Tracker',
      debt_sub: 'Record money lent or borrowed and keep its status up to date.',
      debt_total_lent: 'Total Lent (Pending)',
      debt_total_borrowed: 'Total Borrowed (Pending)',
      debt_type: 'Entry Type',
      debt_lent: 'Lent / Receivable',
      debt_borrowed: 'Borrowed / Payable',
      debt_person: 'Person Name',
      debt_due_date: 'Due Date (Optional)',
      debt_note: 'Note (Optional)',
      debt_add: 'Add Entry',
      debt_save: 'Save Changes',
      debt_pending: 'Pending',
      debt_settled: 'Settled',
      debt_mark_pending: 'Mark Pending',
      debt_mark_settled: 'Mark Settled',
      debt_empty: 'No lent or borrowed entries yet.',
      bill_title: 'Recurring Bills / Monthly Checklist',
      bill_sub: 'Mark each recurring commitment paid for the current month.',
      bill_month_status: 'This Month: Paid / Pending',
      bill_total_amount: 'Total Monthly Bill Amount',
      bill_name: 'Bill / Commitment',
      bill_amount: 'Estimated / Fixed Amount',
      bill_due_day: 'Due Day of Month',
      bill_add: 'Add Bill',
      bill_save: 'Save Changes',
      bill_paid: 'Paid',
      bill_pending: 'Pending',
      bill_mark_paid: 'Mark Paid',
      bill_mark_unpaid: 'Mark Unpaid',
      bill_due: 'Due',
      bill_empty: 'No recurring bills added yet.',
      common_edit: 'Edit',
      common_delete: 'Delete',
      common_cancel: 'Cancel',
      common_delete_confirm: 'Are you sure you want to delete this entry?',
      debt_saved: 'Lent / borrowed entry saved.',
      debt_status_updated: 'Entry status updated.',
      debt_deleted: 'Entry deleted.',
      bill_saved: 'Monthly bill saved.',
      bill_status_updated: 'Bill status updated for this month.',
      bill_deleted: 'Bill deleted.',
      finance_invalid_amount: 'Enter a valid amount greater than zero.',
      bill_invalid_due_day: 'Enter a due day between 1 and 31.',

      // Monthly Summary & 1st-of-Month Modal
      summary_section_title: 'Monthly Summary Inspector',
      summary_section_sub: 'Review any past or current month breakdown and copy a clean report.',
      summary_pick_month: 'Select Month',
      summary_open_modal: 'Open Full Summary',
      summary_copy_btn: 'Copy Summary',
      summary_dismiss_btn: 'Dismiss for this month',
      summary_got_it: 'Got it',
      summary_total_income: 'Total Income (+)',
      summary_total_expense: 'Total Expense (-)',
      summary_net_savings: 'Net Savings / Balance',
      summary_surplus: 'Surplus',
      summary_deficit: 'Deficit',
      summary_balanced: 'Balanced',
      summary_top_category: 'Highest Expense Category',
      summary_top_entry: 'Top Expense Entry',
      summary_tx_count: 'Total Transactions',
      summary_none: 'None',
      summary_empty_month: 'No transactions recorded in this month yet.',
      summary_title_suffix: 'Summary',
      summary_first_badge: '1st of Month · Previous Month Recap',

      // Settings
      set_appearance: 'Appearance & Preferences',
      set_language: 'App Language',
      set_language_sub: 'Switch interface between English and Bangla (বাংলা).',
      set_color_mode: 'Color Mode',
      set_color_mode_sub: 'Switch between crisp IDE Dark and clean Light mode.',
      set_accent: 'Accent Theme Color',
      set_accent_sub: 'Personalize highlight and button accents across LifeDesk.',
      set_currency: 'Default Currency',
      set_currency_sub: 'Used across Expense Tracker, Shopping List, and Dashboard.',
      set_backup: 'Backup & Data Management',
      set_export: 'Export All Data (JSON)',
      set_import: 'Import JSON Backup',
      set_reset: 'Reset All Data'
    },
    bn: {
      // Navigation & Topbar
      nav_group_workspace: 'ওয়ার্কস্পেস',
      nav_group_life: 'দৈনন্দিন ও পরিকল্পনা',
      nav_group_utils: 'ডেইলি ইউটিলিটিজ',
      nav_dashboard: 'ড্যাশবোর্ড',
      nav_tasks: 'কাজের তালিকা',
      nav_notes: 'নোটস',
      nav_expense: 'আয়-ব্যয় ও দৈনিক খাতা',
      nav_calculators: 'স্মার্ট ক্যালকুলেটর',
      nav_shopping: 'বাজার তালিকা',
      nav_journal: 'দৈনিক জার্নাল',
      nav_focus: 'ফোকাস ও অভ্যাস',
      nav_text_security: 'টেক্সট ও সিকিউরিটি',
      nav_image_tools: 'ইমেজ টুলস',
      nav_settings: 'সেটিংস ও ব্যাকআপ',
      search_placeholder: 'কাজ, নোট, টুলস খুঁজুন... (Ctrl+K)',

      // Dashboard
      dash_pill: 'পার্সোনাল কমান্ড সেন্টার',
      dash_subline:
        'আপনার প্রতিদিনের কাজ, তারিখ অনুযায়ী আয়-ব্যয়, জার্নাল ও প্রয়োজনীয় টুলস সব একসাথে — সম্পূর্ণ আপনার ব্রাউজারেই সংরক্ষিত।',
      dash_kpi_tasks: 'বাকি কাজ',
      dash_kpi_finance: 'মাসিক আয় বনাম ব্যয়',
      dash_kpi_notes: 'মোট নোট',
      dash_kpi_life: 'বাজার ও জার্নাল',
      dash_quick_title: 'কুইক-অ্যাক্সেস মডিউল',
      dash_quick_sub: 'যেকোনো টুলে সরাসরি চলে যান',
      dash_activity_title: 'সাম্প্রতিক কার্যক্রম',
      dash_activity_sub: 'আপনার ওয়ার্কস্পেসের সর্বশেষ আপডেট',
      dash_daily_rhythm: 'দৈনন্দিন রুটিন',
      dash_focus_title: 'ফোকাস, অভ্যাস ও কাউন্টডাউন',
      dash_open_focus: 'ফোকাস খুলুন →',
      dash_empty_habits: 'এখনো কোনো অভ্যাস যোগ করা হয়নি',
      dash_empty_countdowns: 'কাছাকাছি কোনো তারিখ নেই',
      backup_reminder_title: 'সর্বশেষ পরিবর্তনের ব্যাকআপ নিন',
      backup_reminder_sub: 'শেষ JSON ব্যাকআপের পর আপনার ওয়ার্কস্পেসে পরিবর্তন হয়েছে।',
      backup_reminder_never: 'JSON ব্যাকআপ এক্সপোর্ট করে আপনার ওয়ার্কস্পেসের একটি কপি রাখুন।',
      backup_export_now: 'এখনই JSON এক্সপোর্ট',
      backup_remind_later: 'পরে মনে করিয়ে দিন',
      backup_exported: 'JSON ব্যাকআপ এক্সপোর্ট হয়েছে।',

      // Helpful Empty States
      task_empty: 'এখনো কোনো কাজ নেই। দিন গুছিয়ে নিতে একটি কাজ যোগ করুন।',
      task_empty_cta: 'প্রথম কাজ যোগ করুন',
      task_empty_filtered: 'বর্তমান ফিল্টারে কোনো কাজ পাওয়া যায়নি।',
      notes_empty: 'এখনো কোনো নোট নেই। ভাবনা বা মনে রাখার বিষয় লিখুন।',
      notes_empty_cta: 'প্রথম নোট তৈরি করুন',
      notes_empty_editor: 'তালিকা থেকে নোট বেছে নিন অথবা নতুন নোট তৈরি করুন।',
      notes_empty_filtered: 'আপনার অনুসন্ধানের সাথে কোনো নোট মেলেনি।',
      expense_empty_cta: 'প্রথম হিসাব যোগ করুন',
      debt_empty_cta: 'প্রথম ধার-দেনার হিসাব যোগ করুন',
      bill_empty_cta: 'প্রথম মাসিক বিল যোগ করুন',
      habit_empty: 'এখনো কোনো অভ্যাস নেই। স্ট্রিক শুরু করতে একটি অভ্যাস যোগ করুন।',
      habit_empty_cta: 'প্রথম অভ্যাস যোগ করুন',
      countdown_empty: 'এখনো কোনো গুরুত্বপূর্ণ তারিখ নেই। পরীক্ষা, বিল বা মাইলস্টোন যোগ করুন।',
      countdown_empty_cta: 'প্রথম কাউন্টডাউন যোগ করুন',
      shopping_empty: 'আপনার বাজার তালিকা খালি। আনুমানিক খরচ দেখতে একটি পণ্য যোগ করুন।',
      shopping_empty_cta: 'প্রথম পণ্য যোগ করুন',
      shopping_empty_filtered: 'বর্তমান ফিল্টারে কোনো পণ্য পাওয়া যায়নি।',
      journal_empty: 'এখনো কোনো জার্নাল লেখা নেই। আপনার প্রথম অনুভূতি লিখুন।',
      journal_empty_cta: 'প্রথম অনুভূতি লিখুন',
      journal_empty_filtered: 'অনুসন্ধান বা মুড ফিল্টারে কোনো জার্নাল পাওয়া যায়নি।',

      // Module View Titles
      view_tasks_title: 'টাস্ক ম্যানেজার',
      view_tasks_sub: 'অগ্রাধিকার, ক্যাটাগরি, সময়সীমা ও অগ্রগতিসহ কাজ গুছিয়ে রাখুন।',
      view_notes_title: 'নোটস ম্যানেজার',
      view_notes_sub: 'রঙিন ট্যাগ, পিন ও অটো-সেভসহ নোট লিখুন এবং খুঁজুন।',
      view_expense_title: 'আয়-ব্যয় ও দৈনিক হিসাব খাতা',
      view_expense_sub: 'কোন তারিখে কত আয় ও কত খরচ হয়েছে তা পয়েন্ট আকারে দেখুন, সাথে মাসিক বাজেট ও বিগত মাসের সারসংক্ষেপ।',
      view_calculators_title: 'স্মার্ট ক্যালকুলেটর',
      view_calculators_sub: 'বয়স, শতকরা ও ডিসকাউন্ট, বিএমআই, তারিখের পার্থক্য এবং লোন ইএমআই হিসাব।',
      view_shopping_title: 'বাজার তালিকা',
      view_shopping_sub: 'পণ্যের পরিমাণ, আনুমানিক খরচ বনাম কেনা খরচ এবং শপিং হিস্টোরি।',
      view_journal_title: 'দৈনিক জার্নাল',
      view_journal_sub: 'প্রতিদিনের অনুভূতি, মুড এবং স্মৃতি লিখে রাখুন ও খুঁজুন।',
      view_focus_title: 'ফোকাস ও অভ্যাস',
      view_focus_sub: 'পমোডোরো ফোকাস টাইমার, অভ্যাসের স্ট্রিক, গুরুত্বপূর্ণ তারিখের কাউন্টডাউন ও ঐচ্ছিক নামাজের সময়।',
      view_text_title: 'টেক্সট ও সিকিউরিটি টুলস',
      view_text_sub: 'শব্দ গণনা, কেস পরিবর্তন, শক্তিশালী পাসওয়ার্ড, কিউআর কোড এবং ইউনিট কনভার্টার।',
      view_image_title: 'ইমেজ টুলস',
      view_image_sub: 'ব্রাউজারের ভেতরেই ছবি কম্প্রেস, রিসাইজ, ফরম্যাট পরিবর্তন ও Base64 রূপান্তর।',
      view_settings_title: 'সেটিংস ও ব্যাকআপ',
      view_settings_sub: 'থিম, ভাষা, লোকাল স্টোরেজ ব্যাকআপ এবং ডাটা রিসেট পরিচালনা করুন।',

      // Expenses & Daily Ledger
      exp_currency: 'মুদ্রা',
      exp_month_income: 'এই মাসের আয়',
      exp_month_expense: 'এই মাসের ব্যয়',
      exp_month_balance: 'নিট ব্যালেন্স (নির্বাচিত মাস)',
      exp_monthly_budget: 'মাসিক বাজেট',
      exp_set_budget: 'বাজেট সেট',
      exp_add_tx: 'নতুন হিসাব যোগ করুন',
      exp_type_expense: 'খরচ (ব্যয়)',
      exp_type_income: 'আয়',
      exp_desc_label: 'বিবরণ',
      exp_desc_placeholder: 'যেমন: বাজার খরচ বা মাসিক বেতন',
      exp_amount_label: 'পরিমাণ',
      exp_category_label: 'ক্যাটাগরি',
      exp_date_label: 'তারিখ',
      exp_add_btn: 'হিসাব যোগ করুন',
      exp_view_daily: 'দৈনিক খাতা (তারিখ ও পয়েন্ট অনুযায়ী)',
      exp_view_flat: 'সব লেনদেন তালিকা',
      exp_search_placeholder: 'হিসাব খুঁজুন...',
      exp_filter_all: 'সব ধরন',
      exp_filter_expense: 'শুধু খরচ',
      exp_filter_income: 'শুধু আয়',
      exp_daily_income_pts: 'আয়ের পয়েন্ট (+)',
      exp_daily_expense_pts: 'খরচের পয়েন্ট (-)',
      exp_no_income_day: 'এই তারিখে কোনো আয় নেই',
      exp_no_expense_day: 'এই তারিখে কোনো খরচ নেই',
      exp_day_net: 'দিনের নিট',
      exp_empty: 'এখনো কোনো হিসাব নেই। আপনার প্রথম আয় বা খরচ যোগ করুন!',
      exp_empty_filtered: 'এই মাস বা ফিল্টারে কোনো হিসাব পাওয়া যায়নি।',

      // Everyday Finance
      finance_extra_title: 'দৈনন্দিন আর্থিক হিসাব',
      finance_extra_sub: 'পাওনা-দেনা ও মাসিক দায়গুলো গুছিয়ে রাখুন।',
      debt_title: 'ধার-দেনা খাতা',
      debt_sub: 'কাউকে ধার দেওয়া বা কারও কাছ থেকে ধার নেওয়ার হিসাব রাখুন।',
      debt_total_lent: 'মোট পাওনা (বাকি)',
      debt_total_borrowed: 'মোট দেনা (বাকি)',
      debt_type: 'হিসাবের ধরন',
      debt_lent: 'ধার দিয়েছি / পাওনা',
      debt_borrowed: 'ধার নিয়েছি / দেনা',
      debt_person: 'ব্যক্তির নাম',
      debt_due_date: 'ফেরতের তারিখ (ঐচ্ছিক)',
      debt_note: 'নোট (ঐচ্ছিক)',
      debt_add: 'হিসাব যোগ করুন',
      debt_save: 'পরিবর্তন সংরক্ষণ',
      debt_pending: 'বাকি',
      debt_settled: 'পরিশোধিত',
      debt_mark_pending: 'বাকি হিসেবে দিন',
      debt_mark_settled: 'পরিশোধিত হিসেবে দিন',
      debt_empty: 'এখনো কোনো ধার-দেনার হিসাব নেই।',
      bill_title: 'মাসিক বিল চেকলিস্ট',
      bill_sub: 'এই মাসের নিয়মিত বিলগুলো পরিশোধিত হিসেবে চিহ্নিত করুন।',
      bill_month_status: 'এই মাস: পরিশোধিত / বাকি',
      bill_total_amount: 'মাসিক বিলের মোট পরিমাণ',
      bill_name: 'বিল / মাসিক দায়',
      bill_amount: 'আনুমানিক / নির্দিষ্ট পরিমাণ',
      bill_due_day: 'মাসের বিল দেওয়ার দিন',
      bill_add: 'বিল যোগ করুন',
      bill_save: 'পরিবর্তন সংরক্ষণ',
      bill_paid: 'পরিশোধিত',
      bill_pending: 'বাকি',
      bill_mark_paid: 'পরিশোধিত চিহ্নিত করুন',
      bill_mark_unpaid: 'বাকি চিহ্নিত করুন',
      bill_due: 'নির্ধারিত দিন',
      bill_empty: 'এখনো কোনো মাসিক বিল যোগ করা হয়নি।',
      common_edit: 'সম্পাদনা',
      common_delete: 'মুছুন',
      common_cancel: 'বাতিল',
      common_delete_confirm: 'আপনি কি এই হিসাবটি মুছে ফেলতে চান?',
      debt_saved: 'ধার-দেনার হিসাব সংরক্ষণ হয়েছে।',
      debt_status_updated: 'হিসাবের অবস্থা পরিবর্তন হয়েছে।',
      debt_deleted: 'হিসাব মুছে ফেলা হয়েছে।',
      bill_saved: 'মাসিক বিল সংরক্ষণ হয়েছে।',
      bill_status_updated: 'এই মাসের বিলের অবস্থা পরিবর্তন হয়েছে।',
      bill_deleted: 'বিল মুছে ফেলা হয়েছে।',
      finance_invalid_amount: 'শূন্যের বেশি সঠিক পরিমাণ লিখুন।',
      bill_invalid_due_day: 'মাসের ১ থেকে ৩১ তারিখের মধ্যে দিন লিখুন।',

      // Monthly Summary & 1st-of-Month Modal
      summary_section_title: 'বিগত মাসের হিসাব সারসংক্ষেপ',
      summary_section_sub: 'যেকোনো মাসের আয়-ব্যয়ের পূর্ণাঙ্গ সারাংশ দেখুন এবং কপি করুন।',
      summary_pick_month: 'মাস নির্বাচন করুন',
      summary_open_modal: 'বিস্তারিত দেখুন',
      summary_copy_btn: 'সারসংক্ষেপ কপি করুন',
      summary_dismiss_btn: 'এই মাসের জন্য বন্ধ করুন',
      summary_got_it: 'বুঝেছি',
      summary_total_income: 'মোট আয় (+)',
      summary_total_expense: 'মোট খরচ (-)',
      summary_net_savings: 'নিট সঞ্চয় / ব্যালেন্স',
      summary_surplus: 'উদ্বৃত্ত',
      summary_deficit: 'ঘাটতি',
      summary_balanced: 'সমান',
      summary_top_category: 'সর্বোচ্চ খরচের খাত',
      summary_top_entry: 'সবচেয়ে বড় খরচ',
      summary_tx_count: 'মোট লেনদেন',
      summary_none: 'নেই',
      summary_empty_month: 'নির্বাচিত মাসে কোনো লেনদেন পাওয়া যায়নি।',
      summary_title_suffix: '-এর হিসাব সারসংক্ষেপ',
      summary_first_badge: 'মাসের ১ তারিখ · বিগত মাসের হিসাব সারসংক্ষেপ',

      // Settings
      set_appearance: 'অ্যাপিয়ারেন্স ও পছন্দ',
      set_language: 'অ্যাপের ভাষা (Language)',
      set_language_sub: 'পুরো ইন্টারফেস বাংলা অথবা ইংরেজিতে ব্যবহার করুন।',
      set_color_mode: 'কালার মোড',
      set_color_mode_sub: 'ডার্ক এবং লাইট মোডের মধ্যে পরিবর্তন করুন।',
      set_accent: 'অ্যাকসেন্ট রঙ',
      set_accent_sub: 'বাটন ও হাইলাইটের রঙ নিজের মতো সাজান।',
      set_currency: 'ডিফল্ট মুদ্রা',
      set_currency_sub: 'আয়-ব্যয়, বাজার তালিকা ও ড্যাশবোর্ডে ব্যবহৃত হবে।',
      set_backup: 'ব্যাকআপ ও ডাটা ম্যানেজমেন্ট',
      set_export: 'সব ডাটা এক্সপোর্ট (JSON)',
      set_import: 'JSON ব্যাকআপ ইমপোর্ট',
      set_reset: 'সব ডাটা রিসেট করুন'
    }
  };

  function getLang() {
    const lang = LifeDesk.Storage && LifeDesk.Storage.getState().settings.language;
    return lang === 'bn' ? 'bn' : 'en';
  }

  function t(key) {
    const lang = getLang();
    return (DICT[lang] && DICT[lang][key]) || DICT.en[key] || key;
  }

  function formatMonthYear(monthStr, langOverride) {
    if (!monthStr || !/^\d{4}-\d{2}$/.test(monthStr)) return monthStr || '';
    const [y, m] = monthStr.split('-').map(Number);
    const dt = new Date(y, m - 1, 1);
    const lang = langOverride || getLang();
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
      month: 'long',
      year: 'numeric'
    }).format(dt);
  }

  function formatFullDate(isoDate, langOverride) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const lang = langOverride || getLang();
    return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(dt);
  }

  function applyTranslations() {
    const lang = getLang();
    document.documentElement.setAttribute('lang', lang);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (val) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      const val = t(key);
      if (val) el.setAttribute('placeholder', val);
    });

    const langToggleBtn = document.getElementById('lang-toggle-btn');
    if (langToggleBtn) {
      langToggleBtn.textContent = lang === 'bn' ? 'EN' : 'বাংলা';
      langToggleBtn.title = lang === 'bn' ? 'Switch to English' : 'বাংলায় পরিবর্তন করুন';
    }

    const settingsLangSel = document.getElementById('settings-lang-select');
    if (settingsLangSel) {
      settingsLangSel.value = lang;
    }
  }

  LifeDesk.I18n = {
    getLang,
    t,
    formatMonthYear,
    formatFullDate,
    applyTranslations
  };
})(window.LifeDesk = window.LifeDesk || {});
