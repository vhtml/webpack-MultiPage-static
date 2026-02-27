require('../../css/lib/reset.css')
require('../../css/common/global.css')
require('../../css/common/grid.css')
require('../../css/page/index.less')
require('../components/sidebar/sidebar.css')

var Sidebar = require('../components/sidebar/index.js')

Sidebar.init()

var currentData = Sidebar.getCurrentData()

/* eslint-disable no-undef */
$('.g-bd').append('<p class="text">' + currentData.text + '</p>')

if (currentData.pageImg && currentData.pageImg !== require('../../img/4.png')) {
  $('.g-bd .img img').attr('src', currentData.pageImg)
}

$('.btn').click(function () {
  require.ensure(['../components/dialog/index.js'], function (require) {
    var Dialog = require('../components/dialog/index.js')
    new Dialog(Sidebar.getDialogImg())
  })
})
