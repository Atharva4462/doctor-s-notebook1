require('dotenv').config();

(async () => {
  try {
    const { createClient } = await import('@supabase/supabase-js');

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucket = process.env.SUPABASE_BUCKET || 'case-papers';

    if (!url || !key) {
      console.error('SUPABASE_URL or SUPABASE_ANON_KEY not set in .env');
      process.exit(1);
    }

    const client = createClient(url, key);
    const adminClient = serviceKey ? createClient(url, serviceKey) : null;

    console.log('Checking authenticated user (anon/client)');
    const { data: userData, error: userErr } = await client.auth.getUser();
    if (userErr) console.error('getUser error:', userErr.message || userErr);
    console.log('getUser result:', userData?.user ?? null);

    console.log('Listing buckets (anon client)');
    const { data: buckets, error: bucketsErr } = await client.storage.listBuckets();
    if (bucketsErr) console.error('listBuckets error:', bucketsErr.message || bucketsErr);
    console.log('buckets:', buckets);

    console.log('Attempting upload using anon/client...');
    const fileName = `debug-${Date.now()}.txt`;
    const content = 'debug upload ' + new Date().toISOString();

    const { error: uploadErr } = await client.storage.from(bucket).upload(fileName, Buffer.from(content), {
      contentType: 'text/plain',
      upsert: true,
    });

    if (uploadErr) {
      console.error('Anon upload error:', uploadErr.message || uploadErr);
    } else {
      const { data: urlData } = client.storage.from(bucket).getPublicUrl(fileName);
      console.log('Anon upload public URL:', urlData.publicUrl);
    }

    if (adminClient) {
      console.log('Attempting upload using service_role (admin) client...');
      const { error: adminUploadErr } = await adminClient.storage.from(bucket).upload(fileName + '.admin', Buffer.from(content), {
        contentType: 'text/plain',
        upsert: true,
      });
      if (adminUploadErr) console.error('Admin upload error:', adminUploadErr.message || adminUploadErr);
      else {
        const { data: adminUrl } = adminClient.storage.from(bucket).getPublicUrl(fileName + '.admin');
        console.log('Admin upload public URL:', adminUrl.publicUrl);
      }
    } else {
      console.log('No SUPABASE_SERVICE_ROLE_KEY present — skipped admin upload test');
    }

    console.log('Debug script finished.');
  } catch (err) {
    console.error('Unexpected error in debug script:', err);
    process.exit(1);
  }
})();
