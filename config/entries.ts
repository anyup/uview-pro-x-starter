/**
 * 首页入口的唯一数据源
 * 增删示例页时：这里改 path / 文案 key，同步改 pages.json 与 locales/lang/*.json
 * 校验：node scripts/verify-starter.mjs
 */
export type EntryItem = {
	/** 页面路径，不带前导斜杠，必须已在 pages.json 注册 */
	path: string
	/** 标题文案 key（demo 命名空间下） */
	titleKey: string
	/** 描述文案 key（demo 命名空间下） */
	descKey: string
}

export const entries: EntryItem[] = [
	{
		path: 'pages/demo/components/index',
		titleKey: 'entries.componentsTitle',
		descKey: 'entries.componentsDesc'
	},
	{
		path: 'pages/demo/form/index',
		titleKey: 'entries.formTitle',
		descKey: 'entries.formDesc'
	},
	{
		path: 'pages/demo/request/index',
		titleKey: 'entries.requestTitle',
		descKey: 'entries.requestDesc'
	},
	{
		path: 'pages/demo/utils/index',
		titleKey: 'entries.utilsTitle',
		descKey: 'entries.utilsDesc'
	},
	{
		path: 'pages/demo/list/index',
		titleKey: 'entries.listTitle',
		descKey: 'entries.listDesc'
	}
]