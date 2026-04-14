require('./css/dialog.css')
var html = require('./tmpl/dialog.html')

/* eslint-disable no-undef */
module.exports = function (customImgSrc) {
  var $dialog = $(html).clone()
  
  if (customImgSrc) {
    $dialog.find('.img').attr('src', customImgSrc)
  }
  
  $dialog.find('.close').on('click', function () {
    $dialog.fadeOut(function () {
      $(this).remove()
    })
  })
  $('body').append($dialog)
  $dialog.fadeIn()
}
