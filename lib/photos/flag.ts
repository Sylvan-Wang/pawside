/**
 * 相册开关 NEXT_PUBLIC_PHOTO_ALBUM，默认关。
 *
 * 线上 `user_photos` 表和 `user-photos` 存储桶还没建（迁移等 xxa 批准，见 #113 第 1 节第 2 条），
 * 入口开着用户点进去只会看到报错。关着时：设置页不显示「我的相册」，相册页 404，
 * 小爪里不显示 📷、不去读相册。迁移执行并实测上传后再在 Netlify 打开。
 */
export function isPhotoAlbumEnabled(flag: string | undefined = process.env.NEXT_PUBLIC_PHOTO_ALBUM): boolean {
  return flag === '1' || flag === 'true'
}
