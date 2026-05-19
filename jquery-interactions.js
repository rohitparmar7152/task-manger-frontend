// ══════════════════════════════════════════
//  jquery-interactions.js
// ══════════════════════════════════════════
$(document).ready(function () {

  // Filter buttons
  $(document).on('click', '.filter-btn', function () {
    $('.filter-btn').removeClass('active');
    $(this).addClass('active');
    filter = $(this).data('filter');
    render();
  });

  // Fade action buttons on hover
  $(document).on('mouseenter', '.todo-item', function () {
    $(this).find('.todo-actions').stop(true).animate({ opacity: 1 }, 150);
  });
  $(document).on('mouseleave', '.todo-item', function () {
    $(this).find('.todo-actions').stop(true).animate({ opacity: 0.3 }, 200);
  });

  // Add button pulse
  $(document).on('click', '#addBtn', function () {
    $(this).addClass('btn-pulse');
    setTimeout(() => { $('#addBtn').removeClass('btn-pulse'); }, 300);
  });

  // Input focus ring
  $('#todoInput').on('focus', function () { $('.input-row').addClass('input-focused'); });
  $('#todoInput').on('blur',  function () { $('.input-row').removeClass('input-focused'); });

  // Slide up on delete
  $(document).on('click', '[data-del]', function (e) {
    e.stopPropagation();
    const id  = +$(this).data('del');
    const row = $(this).closest('.todo-item');
    row.slideUp(200, function () { deleteTodo(id); });
  });

  // Priority dot tooltip + scale chaining
  $(document).on('mouseenter', '.priority-dot', function () {
    const p = $(this).hasClass('p-high') ? 'High Priority'
            : $(this).hasClass('p-mid')  ? 'Mid Priority' : 'Low Priority';
    $(this).attr('title', p).css('cursor','help')
           .css('transform','scale(1.5)').css('transition','transform 0.15s');
  });
  $(document).on('mouseleave', '.priority-dot', function () {
    $(this).css('transform', 'scale(1)');
  });

  // Navbar scroll shadow
  $(window).on('scroll', function () {
    $(this).scrollTop() > 10
      ? $('.navbar').addClass('navbar-scrolled')
      : $('.navbar').removeClass('navbar-scrolled');
  });

  // Live clock seconds tick colour
  setInterval(function () {
    const s = new Date().getSeconds();
    $('#clockTime').css('color', s % 2 === 0 ? '#c8f265' : '#a8d245');
  }, 1000);

});
