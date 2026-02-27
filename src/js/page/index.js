// 引入css
require('../../css/lib/reset.css')
require('../../css/common/global.css')
require('../../css/common/theme.css')
require('../../css/common/grid.css')
require('../../css/page/index.less')

// 引入组件
var ThemeSwitcher = require('../components/theme-switcher/index.js')
var PageEditor = require('../components/page-editor/index.js')

/* eslint-disable no-undef */

// 初始化主题切换器
new ThemeSwitcher()

// 初始化页面编辑器
var pageEditor = new PageEditor()

// 获取当前数据
var currentData = pageEditor.currentData

// 添加页面内容
$('.g-bd').append('<p class="text">' + currentData.text + '</p>')

// 更新页面图片
$('.g-bd .img img').attr('src', currentData.pageImage)

// 增加事件
$('.btn').click(function () {
  require.ensure(['../components/dialog/index.js'], function (require) {
    var Dialog = require('../components/dialog/index.js')
    new Dialog()
  })
})
