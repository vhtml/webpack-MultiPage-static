// 加载模块css
require('./css/dialog.css')
// 加载模板
var html = require('./tmpl/dialog.html')

// 默认弹窗图片
var defaultDialogImage = require('./img/1.png')

/* eslint-disable no-undef */
module.exports = function () {
  var $dialog = $(html).clone()
  
  // 使用自定义弹窗图片（如果存在），否则使用默认图片
  var dialogImgSrc = window.dialogImagePath || defaultDialogImage
  $dialog.find('.img').attr('src', dialogImgSrc)
  
  $dialog.find('.close').on('click', function () {
    $dialog.fadeOut(function () {
      $(this).remove()
    })
  })
  $('body').append($dialog)
  $dialog.fadeIn()
}
