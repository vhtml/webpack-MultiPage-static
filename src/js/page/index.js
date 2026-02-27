// 引入css
require('../../css/lib/reset.css')
require('../../css/common/global.css')
require('../../css/common/grid.css')
require('../../css/common/theme.css')
require('../../css/page/index.less')

// 引入侧边栏组件
var Sidebar = require('../components/sidebar/index.js')

/* eslint-disable no-undef */
$('.g-bd').append('<p class="text">这是由js生成的一句话。</p>')

// 初始化侧边栏
new Sidebar()

// 增加事件
$('.btn').click(function () {
  require.ensure(['../components/dialog/index.js'], function (require) {
    var Dialog = require('../components/dialog/index.js')
    new Dialog()
  })
})
