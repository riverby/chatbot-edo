import fs from 'node:fs/promises';
import path from 'node:path';

export const PROFILE_TEMPLATE = `# 그대(사용자)에 관하여

## 직역과 자리
- 직책:
- 책임 범위:
- 조직 규모:

## 주요 인물
- (이름이나 가명) — 관계, 현황, 갈등 여부

## 현재 고민
- (반복되는 주제나 의사결정 중인 사안)

## 전하지 말아야 할 것
- (세종에게 알리고 싶지 않은 민감 사항)
`;

/**
 * 주어진 디렉터리에서 profile.md 를 읽어 반환한다.
 * 파일이 없으면 PROFILE_TEMPLATE 으로 생성 후 반환한다.
 *
 * @param {string} dataDir - profile.md 가 위치할 디렉터리 경로
 * @returns {Promise<string>} 프로필 내용
 */
export async function loadProfile(dataDir) {
  const profilePath = path.join(dataDir, 'profile.md');
  try {
    return await fs.readFile(profilePath, 'utf8');
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(profilePath, PROFILE_TEMPLATE, 'utf8');
    return PROFILE_TEMPLATE;
  }
}
