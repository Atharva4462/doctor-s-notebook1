require('dotenv').config();

(async () => {
	try {
		const { createClient } = await import('@supabase/supabase-js');

		const url = process.env.SUPABASE_URL;
		const key = process.env.SUPABASE_ANON_KEY;

		if (!url || !key) {
			console.error('Set SUPABASE_URL and SUPABASE_ANON_KEY in .env');
			process.exit(1);
		}

		const supabase = createClient(url, key);

		console.log('Attempting to sign up a test user...');
		const testEmail = `test+${Date.now()}@example.com`;
		const testPassword = 'Test1234!';

		const { data: signData, error: signErr } = await supabase.auth.signUp({
			email: testEmail,
			password: testPassword,
		});

		if (signErr) {
			console.error('Sign up error:', signErr.message || signErr);
		} else {
			console.log('Sign up result:', signData);
		}

		console.log('Uploading a small test file to Supabase storage...');
		const bucket = process.env.SUPABASE_BUCKET || 'case-papers';
		const fileName = `test-${Date.now()}.txt`;
		const content = 'supabase test upload ' + new Date().toISOString();

		const { error: uploadErr } = await supabase.storage.from(bucket).upload(fileName, Buffer.from(content), {
			contentType: 'text/plain',
			upsert: true,
		});

		if (uploadErr) {
			console.error('Upload error:', uploadErr.message || uploadErr);
			process.exit(1);
		}

		const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
		console.log('Public URL:', urlData.publicUrl);

		console.log('Test completed successfully.');
	} catch (err) {
		console.error('Unexpected error:', err);
		process.exit(1);
	}
})();
