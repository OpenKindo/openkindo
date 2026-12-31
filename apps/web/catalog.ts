import { guideTitles } from '@kindo/docs'

export type Copy = [string, string]
export type Topic = [title: Copy, description: Copy, example: Copy, related: string[]]
export const topics: Record<string, Topic> = {
  platform: [
    ['OpenKindo 平台', 'OpenKindo Platform'],
    [
      '在独立的 Org 中定义对象、授权、运行应用和发布扩展。',
      'Define objects, authorize users, run apps and ship extensions in an isolated Org.'
    ],
    [
      '先在 Sandbox 中安装账单复核包，再为不同用户分配创建、提交和办结权限。',
      'Install the invoice review package in a sandbox and assign separate rights to create, submit and close reviews.'
    ],
    ['developers/platform', 'setup', 'developers/tutorials']
  ],
  'platform/sora': [
    ['Sora 智能助手', 'Sora'],
    [
      '在用户的授权范围内检索知识、调用业务工具并跟踪协作事项。',
      'Search knowledge and follow up on tasks with the permissions of the current user.'
    ],
    [
      '客服核对换电账单时，助手只能读取客服有权查看的记录。办理退款仍需通过支付授权。',
      'An agent can inspect only invoices they can access. Issuing a refund still requires payment authorization.'
    ],
    ['platform/service', 'platform/payments']
  ],
  'platform/sales': [
    ['销售管理', 'Sales Cloud'],
    [
      '从选址线索到合作商机，维护客户和联系人。',
      'Manage accounts, contacts and opportunities from the first site lead.'
    ],
    [
      '门店确认合作后，保留签约主体、联系人和场地信息，供点位准入时核验。',
      'Keep the contracting party, site and contact on file for the location review.'
    ],
    ['platform/locations', 'partners']
  ],
  partners: [
    ['合作伙伴', 'Partners'],
    [
      '管理伙伴入驻、经营委托与自助协作。',
      'Onboard partners and define which sites and services they can manage.'
    ],
    [
      '给区域运营商分配指定门店。委托到期时停止新增作业，保留已发生的分成依据。',
      'Assign stores to a regional operator. When a mandate expires, stop new assignments and retain the basis for prior payouts.'
    ],
    ['platform/channel', 'platform/sales']
  ],
  'platform/service': [
    ['客户服务', 'Service Cloud'],
    ['把咨询、投诉和交易争议关联到服务记录。', 'Link support cases and disputes to service records.'],
    [
      '遇到归还后仍计费，先核对归还凭证与机柜记录，再将差异交给账务团队复核。',
      'If billing continues after a return, compare the receipt with cabinet logs before escalating to billing.'
    ],
    ['platform/revenue', 'platform/sora']
  ],
  'platform/loyalty': [
    ['会员管理', 'Loyalty Management'],
    ['按会员计划管理等级、积分与赠券。', 'Manage tiers, points and rewards by loyalty program.'],
    [
      '骑手完成换电后获得积分，退款时按同一笔交易核查需要退回的权益。',
      'Award points for a completed swap and use the same transaction to reverse benefits on refund.'
    ],
    ['platform/marketing', 'devices/battery-swap']
  ],
  'platform/marketing': [
    ['营销活动', 'Marketing Cloud'],
    ['选择目标人群，安排触达并评估转化。', 'Select audiences, schedule outreach and measure conversions.'],
    [
      '面向即将到期的套餐用户发送续费提醒，对照实际续费记录评估效果。',
      'Send renewal reminders to expiring subscribers and measure subsequent renewals.'
    ],
    ['platform/loyalty', 'platform/revenue']
  ],
  'platform/performance': [
    ['销售绩效', 'Sales Performance Management'],
    [
      '按经营成果认定业绩，计算团队提成与激励。',
      'Attribute sales performance and calculate team incentives.'
    ],
    [
      '区分门店签约和首笔有效交易，按各自的达成时间确认奖励。',
      'Distinguish contract signature from a first successful transaction when calculating bonuses.'
    ],
    ['platform/sales', 'platform/accounting']
  ],
  'platform/revenue': [
    ['收入管理', 'Revenue Management'],
    [
      '从定价、合同和订单，到用量、计费、账单与收款核销。',
      'Connect pricing, contracts and orders to usage, invoicing and payment allocation.'
    ],
    [
      '换电套餐内次数先抵扣，超额用量按合同费率计价。账单复核保留用量依据。',
      'Apply included swaps before pricing overages at the contract rate. Retain usage records for invoice review.'
    ],
    ['developers/tutorials', 'platform/payments', 'platform/accounting']
  ],
  'platform/channel': [
    ['渠道分成', 'Channel Revenue Management'],
    [
      '按合作协议计算分成、返利和应付金额。',
      'Calculate partner shares, rebates and payables under each agreement.'
    ],
    [
      '门店中途更换经营方时，按实际经营期拆分收入。提现结果由支付渠道回执确认。',
      'Split revenue by operating period when the store changes hands. Confirm payouts against provider receipts.'
    ],
    ['platform/payments', 'partners']
  ],
  'platform/payments': [
    ['支付', 'Payments'],
    ['跟踪收款、退款、原单分账和独立付款。', 'Track collections, refunds, payment splits and payouts.'],
    [
      '付款请求超时后先核实原交易，收到渠道确认后再更新结果，避免重复付款。',
      'On timeout, look up the original payment and verify the provider response before attempting another payout.'
    ],
    ['platform/accounting', 'platform/revenue']
  ],
  'platform/accounting': [
    ['财务核算', 'Accounting'],
    [
      '按点位与资产归集收入、成本和调整记录。',
      'Reconcile revenue, costs and adjustments for each location and asset.'
    ],
    [
      '核算单机贡献时，结合交易毛利、巡检费用和设备折旧，追溯到原始凭据。',
      'Trace unit margin, inspection costs and depreciation back to their source records.'
    ],
    ['platform/locations', 'platform/assets']
  ],
  'platform/iot-connector': [
    ['物联网连接器', 'IoT Connector'],
    [
      '复用阿里云、AWS IoT Core 或自建设备云，统一处理遥测、指令与回执。',
      'Reuse Alibaba Cloud, AWS IoT Core or your own device cloud for telemetry, commands and receipts.'
    ],
    [
      '弹宝指令已受理但回执丢失时，保留原指令并等待出仓记录，避免再次弹宝。',
      'When an eject command loses its receipt, keep the original request and reconcile the slot log before dispensing again.'
    ],
    ['developers/iot', 'platform/connected-assets', 'devices/power-banks']
  ],
  'platform/connected-assets': [
    ['联网资产', 'Connected Assets'],
    [
      '跟踪部件、性能和持续故障，核实维修后的恢复情况。',
      'Track components, performance and faults through repair and recovery.'
    ],
    [
      '主板更换后，旧消息仍指向原主板。设备复检通过后再恢复服务容量。',
      'Keep older telemetry attached to the replaced board. Restore capacity only after a successful inspection.'
    ],
    ['platform/field-service', 'platform/assets']
  ],
  'platform/field-service': [
    ['现场服务', 'Field Service and Operations'],
    [
      '协调库存、区域、人力、工单、排程和预防性维护。',
      'Coordinate inventory, territories, crews, work orders and scheduled maintenance.'
    ],
    [
      '补货员按线路领料，逐柜记录实补数量，作业结束后核对剩余库存。',
      'Issue stock by route, record actual replenishment per cabinet and reconcile unused inventory.'
    ],
    ['devices/vending', 'platform/operations']
  ],
  'platform/locations': [
    ['点位管理', 'Location Management'],
    [
      '评估选址、经营资格、投放、续约与退出。',
      'Assess sites, operating rights, deployments, renewals and exits.'
    ],
    [
      '比较午间缺货和晚间空仓需求，判断门店需要临时调拨还是长期增加机柜。',
      'Compare midday shortages with evening return demand before adding a cabinet or moving stock.'
    ],
    ['platform/assets', 'platform/operations']
  ],
  'platform/assets': [
    ['资产管理', 'Asset Management'],
    [
      '从采购、融资、入库到调拨和处置，追踪单件资产的权责与回报。',
      'Track custody and returns from procurement and financing to transfer and disposal.'
    ],
    [
      '设备从甲店迁到乙店时分别记录装撤凭据，让两段经营期的投入与收入可查。',
      'Record removal and installation separately to attribute costs and revenue to the right store.'
    ],
    ['platform/connected-assets', 'platform/locations']
  ],
  'platform/operations': [
    ['服务运营', 'Service Operations'],
    [
      '按时段预测需求，调配资源并核实每次交付。',
      'Forecast demand by time slot, allocate capacity and verify delivery.'
    ],
    [
      '共享充电宝既要有宝可借，也要有仓可还。调拨时同时检查相邻机柜的两个指标。',
      'Balance available chargers with empty return slots across neighboring cabinets.'
    ],
    ['platform/field-service', 'devices/power-banks']
  ],
  'devices/power-banks': [
    ['共享充电宝', 'Power bank sharing'],
    ['按仓位核对电量、借出与异地归还。', 'Track charge, pickup and cross-site returns at slot level.'],
    [
      '甲店借出、乙店归还，按同一实物核算租期，同时更新两台机柜的可借与可还容量。',
      'Match the same unit across pickup and return locations to calculate rental time and update capacity.'
    ],
    ['platform/iot-connector', 'platform/operations']
  ],
  'devices/cables': [
    ['共享充电线', 'Charging cables'],
    ['按固定接口核实供电时段与故障。', 'Meter power delivery and faults at each fixed port.'],
    [
      '用户扫码后按实际通电时长计费。接口频繁断电时安排更换并核算换线成本。',
      'Bill by actual powered time after scanning. Schedule replacements for failing cables and track their cost.'
    ],
    ['platform/field-service', 'platform/revenue']
  ],
  'devices/ev-charging': [
    ['充电桩', 'EV charging'],
    ['管理车位、接口、功率和场站供电容量。', 'Manage parking spaces, connectors and site power limits.'],
    [
      '分时分配功率，分别记录用电量和充完仍占位的时间，核对两类费用。',
      'Allocate power by time of day and charge separately for energy and idle parking.'
    ],
    ['platform/locations', 'platform/revenue']
  ],
  'devices/battery-swap': [
    ['换电柜', 'Battery swapping'],
    ['跟踪柜位、电池健康与跨站流转。', 'Track cabinet slots, battery health and transfers between stations.'],
    [
      '分别确认旧电池收回和可用电池交付。按套餐核对可用次数与超额费用。',
      'Confirm the old battery return and charged replacement independently. Reconcile swaps against plan allowances.'
    ],
    ['platform/connected-assets', 'developers/tutorials']
  ],
  'devices/scooters': [
    ['共享滑板车', 'Shared scooters'],
    [
      '按运营区域调配车辆，管理电量和安全状态。',
      'Rebalance vehicles across zones and monitor charge and safety.'
    ],
    [
      '结束行程时核实停车范围与锁车状态，再安排下一轮换电与调运。',
      'Check parking boundaries and lock status at trip end before assigning the next swap or relocation.'
    ],
    ['platform/operations', 'platform/locations']
  ],
  'devices/e-bikes': [
    ['租赁电动车', 'E-bike rentals'],
    ['按车号管理门店交接、充电与检修。', 'Manage handover, charging and maintenance by vehicle ID.'],
    [
      '店员交车和收车时分别验车，按交接时间核算租金，异常车辆进入检修。',
      'Inspect both handovers, calculate rent from timestamps and route faulty vehicles to maintenance.'
    ],
    ['platform/assets', 'platform/field-service']
  ],
  'devices/vending': [
    ['自助售货机', 'Vending machines'],
    ['监测货道库存、保质期和实际出货量。', 'Monitor stock, expiry dates and actual deliveries by lane.'],
    [
      '一笔订单只出了一件商品时，按出货证据核实差异，并将异常货道列入巡检。',
      'For a partial dispense, reconcile the order against delivery evidence and flag the lane for inspection.'
    ],
    ['platform/operations', 'platform/payments']
  ],
  'devices/lockers': [
    ['共享储物柜', 'Smart lockers'],
    [
      '按尺寸和时段分配柜格，跟踪存取和超时。',
      'Allocate lockers by size and time, tracking retrieval and overstays.'
    ],
    [
      '临时开柜保留使用权，最终退柜后再检查遗留物品并释放柜格。',
      'Keep the reservation on temporary access. Check for belongings before releasing a returned locker.'
    ],
    ['platform/operations', 'platform/service']
  ],
  'use-cases/iot-asset-tracking': [
    ['资产追踪', 'Asset tracking'],
    [
      '把设备身份、部件档案与实际投放地点关联起来。',
      'Connect device identity and component history to deployment sites.'
    ],
    [
      '从电池序列号追到当前所在站点、上一次交接和实际保管人。',
      'Follow a battery serial number to the station, latest handover and current custodian.'
    ],
    ['platform/assets', 'devices/battery-swap']
  ],
  'use-cases/iot-preventative-maintenance': [
    ['预防性维护', 'Preventative maintenance'],
    ['按使用周期和故障趋势安排巡检。', 'Schedule inspections using service intervals and fault trends.'],
    [
      '同一把锁重复告警时合并故障，关联巡检工单和复检结果。',
      'Group repeated lock alarms into one incident linked to the work order and reinspection.'
    ],
    ['platform/field-service', 'devices/lockers']
  ],
  'use-cases/industrial-equipment-monitoring': [
    ['设备监测', 'Equipment monitoring'],
    ['对照遥测、设备日志与实际服务结果。', 'Compare telemetry and device logs with service outcomes.'],
    [
      '检查联网状态正常却未出货的售货机，区分通信成功和实际交付。',
      'Investigate a connected machine that failed to dispense by separating delivery from network acknowledgement.'
    ],
    ['platform/iot-connector', 'devices/vending']
  ],
  'iot-solutions/smart-energy': [
    ['智慧能源', 'Smart energy'],
    ['统筹场站负荷与分时服务需求。', 'Balance site loads with hourly demand.'],
    [
      '晚高峰前为换电站预留充足电池，结合电价安排低峰充电。',
      'Reserve charged batteries for the evening rush and schedule charging at off-peak rates.'
    ],
    ['devices/ev-charging', 'devices/battery-swap']
  ],
  'iot-solutions/light-electric-vehicles': [
    ['轻型电动车', 'Light electric vehicles'],
    [
      '为自由停放和门店租赁分别设计交付流程。',
      'Tailor rental flows to free-floating and store-based fleets.'
    ],
    [
      '滑板车按定位与关锁确认归还，门店车辆按交接记录结算。',
      'Verify scooter returns by position and lock state. Settle rentals at the store using handover records.'
    ],
    ['devices/scooters', 'devices/e-bikes']
  ],
  'solutions/retail': [
    ['无人零售', 'Unattended retail'],
    [
      '结合库存、使用时长与场地成本评估点位价值。',
      'Evaluate sites using inventory, usage time and occupancy cost.'
    ],
    [
      '同一车站可以经营售货机和寄存柜，分别核算商品毛利和柜格利用率。',
      'Operate lockers and vending machines at one station while tracking occupancy and margins separately.'
    ],
    ['devices/lockers', 'devices/vending']
  ],
  'solutions/services': [
    ['定制服务', 'Professional services'],
    [
      '在标准应用上扩展业务规则、流程和报表。',
      'Extend a standard application with business rules, workflows and reports.'
    ],
    [
      '为代理商设计区域激励方案，在 Sandbox 验证后分批启用。',
      'Test regional incentives for partners in a sandbox before rolling them out.'
    ],
    ['partners', 'developers/platform', 'pricing']
  ],
  blog: [
    ['产品动态', 'Blog'],
    ['开发预览 · 用同一个外部编号核对两份账单。', 'Developer preview · Two invoices, one external ID.'],
    [
      '首个联调样例把复核扩展与标准账单分开。扩展能提交复核申请，账单金额仍由 Billing 决定。',
      'The first integration example separates reviews from the invoice. The extension submits a review while Billing retains control over the amount.'
    ],
    ['developers/tutorials', 'developers/reference', 'setup']
  ]
}

export const devices = Object.keys(topics).filter((id) => id.startsWith('devices/'))
export const demos = ['developers/tutorials', 'setup', 'developers/reference']
export const titles: Record<string, Copy> = {
  '': ['物联网经营平台', 'IoT operations platform'],
  ...Object.fromEntries(Object.entries(topics).map(([id, [label]]) => [id, label])),
  ...guideTitles,
  devices: ['支持的设备', 'Supported devices'],
  solutions: ['解决方案', 'Solutions'],
  setup: ['设置', 'Setup'],
  demo: ['在线演示', 'Live demo'],
  pricing: ['定价', 'Pricing'],
  support: ['支持', 'Support'],
  status: ['系统状态', 'System status'],
  sales: ['联系销售', 'Contact sales'],
  signup: ['注册', 'Sign up'],
  login: ['登录', 'Log in'],
  '404': ['页面未找到', 'Page not found']
}

export const menus: [string, [Copy, string[]][]][] = [
  [
    'platform',
    [
      [
        ['应用开发', 'Application development'],
        ['platform', 'platform/sora', 'developers/reference', 'setup']
      ],
      [
        ['点位与资产', 'Locations and assets'],
        ['platform/locations', 'platform/assets', 'platform/operations']
      ],
      [
        ['设备与现场服务', 'Devices and field service'],
        ['platform/iot-connector', 'platform/connected-assets', 'platform/field-service']
      ],
      [
        ['交易与资金', 'Revenue and payments'],
        ['platform/revenue', 'platform/channel', 'platform/payments', 'platform/accounting']
      ],
      [
        ['客户与合作伙伴', 'Customers and partners'],
        [
          'platform/sales',
          'partners',
          'platform/service',
          'platform/loyalty',
          'platform/marketing',
          'platform/performance'
        ]
      ]
    ]
  ],
  [
    'devices',
    [
      [['充电与能源', 'Charging and energy'], devices.slice(0, 4)],
      [['出行与零售', 'Mobility and retail'], devices.slice(4)]
    ]
  ],
  [
    'solutions',
    [
      [
        ['按场景', 'By use case'],
        [
          'use-cases/iot-asset-tracking',
          'use-cases/iot-preventative-maintenance',
          'use-cases/industrial-equipment-monitoring'
        ]
      ],
      [
        ['按行业', 'By industry'],
        ['iot-solutions/smart-energy', 'iot-solutions/light-electric-vehicles', 'solutions/retail']
      ],
      [
        ['按服务', 'By service'],
        ['solutions/services', 'partners', 'sales']
      ]
    ]
  ],
  [
    'developers',
    [
      [
        ['文档', 'Documentation'],
        ['developers', 'developers/platform', 'developers/iot']
      ],
      [
        ['教程与动态', 'Tutorials and news'],
        ['developers/tutorials', 'developers/application-notes', 'blog']
      ],
      [
        ['参考与工具', 'Reference and tools'],
        ['developers/reference', 'developers/tools', 'setup']
      ]
    ]
  ]
]
