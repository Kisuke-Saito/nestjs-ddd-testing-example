import { BadRequestException } from '@nestjs/common';

interface InputShop {
  name: string;
  tel: string;
}
interface ExistingShop {
  tel: string;
  deleted: boolean;
}

export function validateShopTels(
  input: InputShop[],
  existing: ExistingShop[],
): void {
  const telsInInput = input.map((s) => s.tel);
  if (new Set(telsInInput).size !== telsInInput.length) {
    throw new BadRequestException('電話番号が重複しています。');
  }
  const activeExistingTels = new Set(
    existing.filter((s) => !s.deleted).map((s) => s.tel),
  );
  for (const tel of telsInInput) {
    if (activeExistingTels.has(tel)) {
      throw new BadRequestException('電話番号が重複しています。');
    }
  }
}
