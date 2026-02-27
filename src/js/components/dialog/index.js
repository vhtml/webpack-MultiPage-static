require('./css/dialog.css')
var html = require('./tmpl/dialog.html')

/* eslint-disable no-undef */
module.exports = function (customImg) {
  var defaultImg = require('./img/1.png')
  var dialogImg = customImg || defaultImg
  
  var $dialog = $(html).clone()
  $dialog.find('.img').attr('src', dialogImg)
  
  $dialog.find('.close').on('click', function () {
    $dialog.fadeOut(function () {
      $(this).remove()
    })
  })
  
  $('body').append($dialog)
  $dialog.fadeIn()
}
