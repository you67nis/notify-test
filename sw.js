// خدمة إشعارات صفحة اختبار شبكة الدم — بيانات وهمية فقط
self.addEventListener('install', function(){ self.skipWaiting(); });
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });

// إشعار دفع حقيقي (يوصل حتى لو الصفحة مسدودة، بعد ما ينربط مرسل دفعات)
self.addEventListener('push', function(event){
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch(e) {}
  var title = data.title || 'شبكة الدم — اختبار';
  var body  = data.body  || 'طلب جديد في شبكة الدم (اختبار وهمي)';
  var tasks = [ self.registration.showNotification(title, { body: body, tag: 'bn-test-push' }) ];
  // تأكيد محلي أثناء التحقق فقط؛ لا يعمل خارج جهاز الاختبار
  if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
    tasks.push(fetch('/push-ack').then(function(){}, function(){}));
  }
  event.waitUntil(Promise.all(tasks));
});

// ضغطة الإشعار ترجّع المستخدم لصفحة الاختبار
self.addEventListener('notificationclick', function(event){
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(list){
      if (list.length) { return list[0].focus(); }
      return clients.openWindow('./');
    })
  );
});
