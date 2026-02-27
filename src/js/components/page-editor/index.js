require('./css/page-editor.css')

function PageEditor() {
  this.history = JSON.parse(localStorage.getItem('pageHistory')) || []
  this.currentVersion = parseInt(localStorage.getItem('currentVersion')) || 0
  this.originalData = {
    text: '这是由js生成的一句话。',
    pageImage: require('../../../img/4.png'),
    dialogImage: require('../../components/dialog/img/1.png')
  }
  this.currentData = this.getCurrentData()
  this.init()
}

PageEditor.prototype.getCurrentData = function() {
  var saved = localStorage.getItem('currentPageData')
  if (saved) {
    return JSON.parse(saved)
  }
  return {
    text: this.originalData.text,
    pageImage: this.originalData.pageImage,
    dialogImage: this.originalData.dialogImage
  }
}

PageEditor.prototype.init = function() {
  this.render()
  this.bindEvents()
  this.updatePreview()
}

PageEditor.prototype.render = function() {
  var html = `
    <div class="page-editor-sidebar">
      <div class="editor-toggle">⚙️ 页面编辑</div>
      <div class="editor-content">
        <div class="editor-section">
          <h4>修改页面文字</h4>
          <input type="text" class="text-input" placeholder="输入新文字" value="${this.currentData.text}">
        </div>
        
        <div class="editor-section">
          <h4>修改页面图片</h4>
          <div class="file-input-wrapper">
            <input type="file" class="page-image-input" accept="image/*">
            <button class="theme-btn upload-btn">选择图片</button>
            <span class="file-name">${this.getFileName(this.currentData.pageImage)}</span>
          </div>
        </div>
        
        <div class="editor-section">
          <h4>修改弹窗图片</h4>
          <div class="file-input-wrapper">
            <input type="file" class="dialog-image-input" accept="image/*">
            <button class="theme-btn upload-btn">选择图片</button>
            <span class="file-name">${this.getFileName(this.currentData.dialogImage)}</span>
          </div>
        </div>
        
        <div class="editor-section">
          <button class="theme-btn save-btn">保存修改</button>
          <button class="theme-btn reset-btn">恢复默认</button>
        </div>
        
        <div class="editor-section history-section">
          <h4>历史记录</h4>
          <div class="history-list">
            ${this.renderHistory()}
          </div>
        </div>
      </div>
    </div>
  `
  
  var $editor = $(html)
  $('body').append($editor)
  this.$element = $editor
}

PageEditor.prototype.getFileName = function(path) {
  if (path.indexOf('data:') === 0) return '已上传图片'
  if (path.indexOf('/') !== -1) {
    var parts = path.split('/')
    return parts[parts.length - 1]
  }
  return path
}

PageEditor.prototype.renderHistory = function() {
  if (this.history.length === 0) {
    return '<div class="no-history">暂无历史记录</div>'
  }
  
  var self = this
  return this.history.map(function(item, index) {
    var currentClass = index === self.currentVersion ? 'current' : ''
    return `
      <div class="history-item ${currentClass}" data-index="${index}">
        <span class="version">版本 ${index + 1}</span>
        <span class="time">${new Date(item.time).toLocaleString()}</span>
      </div>
    `
  }).join('')
}

PageEditor.prototype.bindEvents = function() {
  var self = this
  
  // 切换侧边栏
  this.$element.find('.editor-toggle').on('click', function() {
    self.$element.toggleClass('open')
  })
  
  // 文件上传按钮
  this.$element.find('.upload-btn').on('click', function() {
    $(this).siblings('input[type="file"]').click()
  })
  
  // 页面图片选择
  this.$element.find('.page-image-input').on('change', function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader()
      reader.onload = function(event) {
        self.currentData.pageImage = event.target.result
        self.$element.find('.page-image-input').siblings('.file-name').text(e.target.files[0].name)
      }
      reader.readAsDataURL(e.target.files[0])
    }
  })
  
  // 弹窗图片选择
  this.$element.find('.dialog-image-input').on('change', function(e) {
    if (e.target.files && e.target.files[0]) {
      var reader = new FileReader()
      reader.onload = function(event) {
        self.currentData.dialogImage = event.target.result
        self.$element.find('.dialog-image-input').siblings('.file-name').text(e.target.files[0].name)
      }
      reader.readAsDataURL(e.target.files[0])
    }
  })
  
  // 保存修改
  this.$element.find('.save-btn').on('click', function() {
    self.saveChanges()
  })
  
  // 恢复默认
  this.$element.find('.reset-btn').on('click', function() {
    self.resetToDefault()
  })
  
  // 历史记录点击
  this.$element.find('.history-list').on('click', '.history-item', function() {
    var index = parseInt($(this).data('index'))
    self.loadVersion(index)
  })
}

PageEditor.prototype.saveChanges = function() {
  var newText = this.$element.find('.text-input').val().trim()
  if (newText) {
    this.currentData.text = newText
  }
  
  // 保存到历史记录
  var historyItem = {
    text: this.currentData.text,
    pageImage: this.currentData.pageImage,
    dialogImage: this.currentData.dialogImage,
    time: Date.now()
  }
  
  this.history.push(historyItem)
  this.currentVersion = this.history.length - 1
  
  // 限制历史记录数量
  if (this.history.length > 10) {
    this.history.shift()
    this.currentVersion--
  }
  
  // 保存到本地存储
  localStorage.setItem('pageHistory', JSON.stringify(this.history))
  localStorage.setItem('currentVersion', this.currentVersion)
  localStorage.setItem('currentPageData', JSON.stringify(this.currentData))
  
  // 更新历史记录显示
  this.$element.find('.history-list').html(this.renderHistory())
  
  // 刷新页面
  window.location.reload()
}

PageEditor.prototype.resetToDefault = function() {
  this.currentData = {
    text: this.originalData.text,
    pageImage: this.originalData.pageImage,
    dialogImage: this.originalData.dialogImage
  }
  this.$element.find('.text-input').val(this.currentData.text)
  this.$element.find('.file-name').text('原始图片')
  localStorage.removeItem('currentPageData')
  localStorage.removeItem('pageHistory')
  localStorage.removeItem('currentVersion')
  window.location.reload()
}

PageEditor.prototype.loadVersion = function(index) {
  if (index >= 0 && index < this.history.length) {
    var version = this.history[index]
    this.currentData = {
      text: version.text,
      pageImage: version.pageImage,
      dialogImage: version.dialogImage
    }
    this.currentVersion = index
    localStorage.setItem('currentVersion', this.currentVersion)
    localStorage.setItem('currentPageData', JSON.stringify(this.currentData))
    window.location.reload()
  }
}

PageEditor.prototype.updatePreview = function() {
  // 更新页面文字
  $('.g-bd .text').text(this.currentData.text)
  
  // 更新页面图片
  $('.g-bd .img img').attr('src', this.currentData.pageImage)
  
  // 更新弹窗图片（通过修改dialog组件使用的图片路径）
  window.dialogImagePath = this.currentData.dialogImage
}

module.exports = PageEditor
