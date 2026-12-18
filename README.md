# dsh-bucket-shield

Zero-token S3/GCS/R2 object storage & presigned URL auditor for JS/TS and Python: flags overlong presigned URL TTLs (> 3600s), public-read/public-read-write object ACLs, unpinned object keys containing raw req input, presigned PUT uploads omitting Content-Type/length conditions, and putObject missing server-side encryption, plus a prefix-pinned short-TTL upload policy validator.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `bucket_shield_scan`: Scan JS/TS and Python object-storage code for overlong presigned TTLs, public-read ACLs, unpinned user object keys, unconstrained PUT uploads, and missing SSE encryption.
- `bucket_shield_generate_policy`: Generate zero-dep prefix-pinned short-TTL object key & presigned upload validator from 'bucket=app-uploads ttlSec=300 maxMb=10'.

## Develop

```bash
npm run check
```

## License

MIT
