export type Locale = 'en' | 'ar'

export const dictionaries: Record<Locale, Record<string, string>> = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.customers': 'Customers',
    'nav.quotations': 'Quotations',
    'nav.follow_ups': 'Follow-ups',
    'nav.pipeline': 'Pipeline',
    'nav.analytics': 'Analytics',
    'nav.templates': 'Templates',
    'nav.team': 'Team',
    'nav.billing': 'Billing',
    'nav.settings': 'Settings',
    'nav.logout': 'Log Out',
    'nav.dark_mode': 'Dark Mode',
    'nav.light_mode': 'Light Mode',
    'nav.language': 'العربية',

    // Common
    'common.search': 'Search...',
    'common.add': 'Add',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.cancel': 'Cancel',
    'common.save': 'Save Changes',
    'common.export': 'Export',
    'common.loading': 'Loading...',
    'common.no_results': 'No results found',
    'common.view_all': 'View all',
    'common.actions': 'Actions',

    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.overview': 'Overview',
    'dashboard.total_customers': 'Total Customers',
    'dashboard.pending_quotations': 'Pending Quotations',
    'dashboard.follow_ups_due': 'Follow-ups Due',
    'dashboard.revenue_won': 'Revenue Won',
    'dashboard.follow_ups_due_title': 'Follow-ups Due',
    'dashboard.recent_customers': 'Recent Customers',
    'dashboard.no_follow_ups': "No follow-ups due. You're all caught up!",
    'dashboard.no_customers': 'No customers yet. Add your first customer!',
    'dashboard.add_customer': 'Add Customer',
    'dashboard.new_enquiries': 'New Enquiries',
    'dashboard.converted': 'Converted',
    'dashboard.potential_revenue': 'Potential Revenue',
    'dashboard.overdue': 'Overdue',
    'dashboard.recent_activity': 'Recent Activity',

    // Customers
    'customers.title': 'Customers',
    'customers.total': 'total customers',
    'customers.add': 'Add Customer',
    'customers.edit': 'Edit Customer',
    'customers.search': 'Search customers...',
    'customers.all_statuses': 'All Statuses',
    'customers.all_sources': 'All Sources',
    'customers.no_customers': 'No customers yet',
    'customers.no_customers_desc': 'Add your first customer to start tracking enquiries and follow-ups.',

    // Quotations
    'quotations.title': 'Quotations',
    'quotations.add': 'New Quotation',
    'quotations.edit': 'Edit Quotation',

    // Follow-ups
    'follow_ups.title': 'Follow-ups',
    'follow_ups.add': 'Schedule Follow-up',
    'follow_ups.edit': 'Edit Follow-up',

    // Pipeline
    'pipeline.title': 'Sales Pipeline',

    // Analytics
    'analytics.title': 'Analytics',

    // Team
    'team.title': 'Team Management',
    'team.invite': 'Invite Member',

    // Billing
    'billing.title': 'Billing & Plans',

    // Settings
    'settings.title': 'Settings',
    'settings.general': 'General',
    'settings.notifications_tab': 'Notifications',
    'settings.data': 'Data',

    // Templates
    'templates.title': 'WhatsApp Templates',
    'templates.add': 'New Template',

    // Notifications
    'notifications.title': 'Notifications',
    'notifications.mark_all_read': 'Mark all read',

    // Statuses
    'status.new': 'New',
    'status.contacted': 'Contacted',
    'status.quoted': 'Quoted',
    'status.follow_up': 'Follow Up',
    'status.won': 'Won',
    'status.lost': 'Lost',
    'status.draft': 'Draft',
    'status.sent': 'Sent',
    'status.accepted': 'Accepted',
    'status.rejected': 'Rejected',
    'status.expired': 'Expired',
    'status.pending': 'Pending',
    'status.completed': 'Completed',
    'status.cancelled': 'Cancelled',
    'status.rescheduled': 'Rescheduled',
  },
  ar: {
    // Navigation
    'nav.dashboard': 'لوحة التحكم',
    'nav.customers': 'العملاء',
    'nav.quotations': 'عروض الأسعار',
    'nav.follow_ups': 'المتابعات',
    'nav.pipeline': 'خط المبيعات',
    'nav.analytics': 'التحليلات',
    'nav.templates': 'القوالب',
    'nav.team': 'الفريق',
    'nav.billing': 'الفواتير',
    'nav.settings': 'الإعدادات',
    'nav.logout': 'تسجيل الخروج',
    'nav.dark_mode': 'الوضع الداكن',
    'nav.light_mode': 'الوضع الفاتح',
    'nav.language': 'English',

    // Common
    'common.search': 'بحث...',
    'common.add': 'إضافة',
    'common.edit': 'تعديل',
    'common.delete': 'حذف',
    'common.cancel': 'إلغاء',
    'common.save': 'حفظ التغييرات',
    'common.export': 'تصدير',
    'common.loading': 'جاري التحميل...',
    'common.no_results': 'لا توجد نتائج',
    'common.view_all': 'عرض الكل',
    'common.actions': 'إجراءات',

    // Dashboard
    'dashboard.title': 'لوحة التحكم',
    'dashboard.overview': 'نظرة عامة',
    'dashboard.total_customers': 'إجمالي العملاء',
    'dashboard.pending_quotations': 'عروض أسعار معلقة',
    'dashboard.follow_ups_due': 'متابعات مستحقة',
    'dashboard.revenue_won': 'الإيرادات المحققة',
    'dashboard.follow_ups_due_title': 'متابعات مستحقة',
    'dashboard.recent_customers': 'العملاء الأخيرين',
    'dashboard.no_follow_ups': 'لا توجد متابعات مستحقة. أحسنت!',
    'dashboard.no_customers': 'لا يوجد عملاء بعد. أضف أول عميل!',
    'dashboard.add_customer': 'إضافة عميل',
    'dashboard.new_enquiries': 'استفسارات جديدة',
    'dashboard.converted': 'تم التحويل',
    'dashboard.potential_revenue': 'إيرادات محتملة',
    'dashboard.overdue': 'متأخرة',
    'dashboard.recent_activity': 'النشاط الأخير',

    // Customers
    'customers.title': 'العملاء',
    'customers.total': 'إجمالي العملاء',
    'customers.add': 'إضافة عميل',
    'customers.edit': 'تعديل عميل',
    'customers.search': 'البحث عن عملاء...',
    'customers.all_statuses': 'جميع الحالات',
    'customers.all_sources': 'جميع المصادر',
    'customers.no_customers': 'لا يوجد عملاء بعد',
    'customers.no_customers_desc': 'أضف أول عميل لبدء تتبع الاستفسارات والمتابعات.',

    // Quotations
    'quotations.title': 'عروض الأسعار',
    'quotations.add': 'عرض سعر جديد',
    'quotations.edit': 'تعديل عرض السعر',

    // Follow-ups
    'follow_ups.title': 'المتابعات',
    'follow_ups.add': 'جدولة متابعة',
    'follow_ups.edit': 'تعديل المتابعة',

    // Pipeline
    'pipeline.title': 'خط المبيعات',

    // Analytics
    'analytics.title': 'التحليلات',

    // Team
    'team.title': 'إدارة الفريق',
    'team.invite': 'دعوة عضو',

    // Billing
    'billing.title': 'الفواتير والخطط',

    // Settings
    'settings.title': 'الإعدادات',
    'settings.general': 'عام',
    'settings.notifications_tab': 'الإشعارات',
    'settings.data': 'البيانات',

    // Templates
    'templates.title': 'قوالب واتساب',
    'templates.add': 'قالب جديد',

    // Notifications
    'notifications.title': 'الإشعارات',
    'notifications.mark_all_read': 'تعيين الكل كمقروء',

    // Statuses
    'status.new': 'جديد',
    'status.contacted': 'تم التواصل',
    'status.quoted': 'تم التسعير',
    'status.follow_up': 'متابعة',
    'status.won': 'مكتسب',
    'status.lost': 'مفقود',
    'status.draft': 'مسودة',
    'status.sent': 'مُرسل',
    'status.accepted': 'مقبول',
    'status.rejected': 'مرفوض',
    'status.expired': 'منتهي',
    'status.pending': 'معلق',
    'status.completed': 'مكتمل',
    'status.cancelled': 'ملغي',
    'status.rescheduled': 'مُعاد جدولته',
  },
}

export function t(key: string, locale: Locale): string {
  return dictionaries[locale]?.[key] || dictionaries['en']?.[key] || key
}
