// 加载模块css
require('./css/dialog.css')
// 加载模板
var html = require('./tmpl/dialog.html')

/* eslint-disable no-undef */
module.exports = function () {
  var $dialog = $(html).clone()
  
  // 检查是否有自定义弹窗图片
  var customDialogImage = localStorage.getItem('customDialogImage')
  if (customDialogImage) {
    $dialog.find('.img').attr('src', customDialogImage)
  }
  
  $dialog.find('.close').on('click', function () {
    $dialog.fadeOut(function () {
      $(this).remove()
    })
  })
  $('body').append($dialog)
  $dialog.fadeIn()
}
