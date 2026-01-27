// 引入css
require('../../css/lib/reset.css')
require('../../css/common/global.css')
require('../../css/common/grid.css')
require('../../css/page/index.less')

/* eslint-disable no-undef */

// 初始化侧边栏
require.ensure(['../components/sidebar/index.js'], function (require) {
  var Sidebar = require('../components/sidebar/index.js')
  new Sidebar()
})

$('.g-bd').append('<p class="text">这是由js生成的一句话。</p>')

// 增加事件
$('.btn').click(function () {
  require.ensure(['../components/dialog/index.js'], function (require) {
    var Dialog = require('../components/dialog/index.js')
    new Dialog()
  })
})
