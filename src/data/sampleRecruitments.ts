// src/data/sampleRecruitments.ts
// サンプル募集。表示名はすべて架空のニックネームで、実在の個人名・連絡先は含まない。
import type { Recruitment } from '../types'
import { addDays } from '../lib/date'
import { judgeStatus } from '../lib/status'

type Seed = Omit<Recruitment, 'date' | 'currentParticipants' | 'status'> & { daysFromToday: number }

const SEEDS: Seed[] = [
  {
    id: 'sample-01', title: '朝のテニスしませんか', sportId: 'tennis', daysFromToday: 2,
    startTime: '10:00', endTime: '12:00', prefecture: '宮崎県', city: '宮崎市', place: '市民の森公園 テニスコート',
    level: 'beginner', minParticipants: 2, capacity: 4, organizerName: 'ひなた',
    comment: 'ラケットの貸し出しあり（2本）。コート代は1人300円ほどです。ラリー中心でゆるくやります。',
    participantNames: ['ひなた'],
  },
  {
    id: 'sample-02', title: '仕事帰りのフットサル 5対5', sportId: 'futsal', daysFromToday: 3,
    startTime: '19:00', endTime: '21:00', prefecture: '宮崎県', city: '宮崎市', place: '市営体育館 サブアリーナ',
    level: 'enjoy', minParticipants: 10, capacity: 14, organizerName: 'けんた',
    comment: '室内用シューズ必須。ビブスはこちらで用意します。施設利用料 1人500円目安。',
    participantNames: ['けんた', 'りく', 'そうま', 'ゆうと', 'たいが', 'はると', 'みなと', 'こうき', 'しゅん'],
  },
  {
    id: 'sample-03', title: 'ダブルスで汗をかこう', sportId: 'badminton', daysFromToday: 4,
    startTime: '13:00', endTime: '15:00', prefecture: '宮崎県', city: '都城市', place: '地区公民館 体育室',
    level: 'enjoy', minParticipants: 2, capacity: 4, organizerName: 'あおい',
    comment: 'シャトルはこちらで持っていきます。久しぶりの方も歓迎です。',
    participantNames: ['あおい', 'さくら', 'めい'],
  },
  {
    id: 'sample-04', title: '3x3バスケ 経験者あつまれ', sportId: 'basketball', daysFromToday: 5,
    startTime: '18:30', endTime: '20:30', prefecture: '福岡県', city: '福岡市', place: '区民総合体育館',
    level: 'experienced', minParticipants: 6, capacity: 10, organizerName: 'つばさ',
    comment: '部活経験者向け。ゲーム形式で回します。費用 1人400円。',
    participantNames: ['つばさ', 'れん', 'かいと'],
  },
  {
    id: 'sample-05', title: '朝の川沿いウォーキング', sportId: 'running', daysFromToday: 1,
    startTime: '07:00', endTime: '08:00', prefecture: '宮崎県', city: '宮崎市', place: '河川敷公園 東口広場集合',
    level: 'beginner', minParticipants: 2, capacity: 20, organizerName: 'のぞみ',
    comment: '1時間で5kmほど。ペースは参加者に合わせます。費用なし。',
    participantNames: ['のぞみ'],
  },
  {
    id: 'sample-06', title: 'ソフトボールで草試合', sportId: 'baseball', daysFromToday: 9,
    startTime: '09:00', endTime: '12:00', prefecture: '鹿児島県', city: '鹿児島市', place: '市民グラウンド B面',
    level: 'enjoy', minParticipants: 12, capacity: 18, organizerName: 'だいち',
    comment: 'グローブを持っている人は持参。ない人には貸します。試合形式で2〜3試合。',
    participantNames: ['だいち', 'ゆうま', 'しょう', 'こうた', 'たくみ', 'りょう', 'まさき', 'あきら', 'ひろ', 'ともや', 'しんじ'],
  },
  {
    id: 'sample-07', title: '本気の卓球練習パートナー募集', sportId: 'table_tennis', daysFromToday: 6,
    startTime: '19:30', endTime: '21:00', prefecture: '熊本県', city: '熊本市', place: '市民体育館 卓球場',
    level: 'competitive', minParticipants: 2, capacity: 4, organizerName: 'しおり',
    comment: '大会に向けた練習です。多球練習とゲーム練習をします。',
    participantNames: ['しおり', 'みゆ', 'かな', 'ゆい'],
  },
  {
    id: 'sample-08', title: 'はじめてのバレーボール体験会', sportId: 'volleyball', daysFromToday: 12,
    startTime: '10:00', endTime: '12:00', prefecture: '宮崎県', city: '延岡市', place: '小学校 学校開放 体育館',
    level: 'beginner', minParticipants: 8, capacity: 12, organizerName: 'みさき',
    comment: 'パス練習から始めます。運動靴とタオル、飲み物を持ってきてください。',
    participantNames: ['みさき', 'ちはる', 'ゆか', 'まい'],
  },
  {
    id: 'sample-09', title: 'みんなでサッカー 人数集めから', sportId: 'soccer', daysFromToday: 15,
    startTime: '14:00', endTime: '16:00', prefecture: '大分県', city: '大分市', place: '河川敷 多目的広場',
    level: 'enjoy', minParticipants: 14, capacity: 22, organizerName: 'そら',
    comment: '7対7以上で試合をしたいです。スパイク推奨。',
    participantNames: ['そら', 'はやと', 'ゆうき', 'けい', 'じん'],
  },
  {
    id: 'sample-10', title: 'お昼休みにシングルス', sportId: 'tennis', daysFromToday: 7,
    startTime: '12:00', endTime: '13:00', prefecture: '福岡県', city: '北九州市', place: '総合運動場 テニスコート',
    level: 'experienced', minParticipants: 2, capacity: 4, organizerName: 'いつき',
    comment: 'シングルスで1セットマッチ。',
    participantNames: ['いつき', 'こはる'],
  },
]

/** 起動日を基準に「今日以降」の日付でサンプルを生成する */
export function createSampleRecruitments(base = new Date()): Recruitment[] {
  return SEEDS.map(({ daysFromToday, ...s }) => ({
    ...s,
    date: addDays(base, daysFromToday),
    currentParticipants: s.participantNames.length,
    status: judgeStatus(s.participantNames.length, s.minParticipants, s.capacity),
  })).sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
}
