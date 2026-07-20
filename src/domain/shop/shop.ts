import { BadRequestException } from '@nestjs/common';
import { IDGenerator } from '../shared/id-generator';
import { Clock } from '../shared/clock';

interface CreateShopInput {
  name: string;
  tel: string;
}

/**
 * 店舗集約。生成時に最低限の不変条件（名前・電話番号の形式）を検証する。
 * 「input内 / 既存との電話番号重複」はエンティティ単体では判断できないため、
 * ドメインサービス validateShopTels 側で扱う。
 */
export class Shop {
  private constructor(
    readonly id: string,
    readonly name: string,
    readonly tel: string,
    readonly deleted: boolean,
    readonly createdAt: Date,
  ) {}

  static create(input: CreateShopInput, idGen: IDGenerator, clock: Clock): Shop {
    const name = input.name?.trim() ?? '';
    if (name.length === 0) {
      throw new BadRequestException('店舗名を入力してください。');
    }
    if (!/^[0-9-]{10,13}$/.test(input.tel)) {
      throw new BadRequestException('電話番号の形式が正しくありません。');
    }
    return new Shop(idGen.generate(), name, input.tel, false, clock.now());
  }

  /** DB からの復元用（バリデーションを通さず値をそのまま組み立てる）。 */
  static reconstruct(props: {
    id: string;
    name: string;
    tel: string;
    deleted: boolean;
    createdAt: Date;
  }): Shop {
    return new Shop(
      props.id,
      props.name,
      props.tel,
      props.deleted,
      props.createdAt,
    );
  }
}
