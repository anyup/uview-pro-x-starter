import { BASE_THEME_NAME } from '@/uni_modules/uview-pro-x';

/**
 * 主题列表：首项是内置基线主题（色板取基线，只需声明 name）
 * 需要更多皮肤时照抄 green 追加即可，name 唯一、label 显示在切换面板
 */
export default [
	{
		name: BASE_THEME_NAME,
		color: {}
	},
	{
		name: 'green',
		label: '清新绿',
		color: {
			primary: '#10b981',
			primaryLight: '#d1fae5',
			primaryDark: '#059669'
		}
	}
];