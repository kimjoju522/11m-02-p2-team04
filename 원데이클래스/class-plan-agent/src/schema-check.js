// 외부 설치 없이 쓰는 작은 JSON Schema 검사기.
// schema/ 폴더의 두 규격 파일이 쓰는 키워드만 지원한다:
// type, required, properties, additionalProperties(false), items, enum,
// minItems, maxItems, minLength, maxLength, pattern, minimum, maximum

function typeOf(value) {
  if (Array.isArray(value)) return 'array';
  if (value === null) return 'null';
  if (typeof value === 'number') return Number.isInteger(value) ? 'integer' : 'number';
  return typeof value;
}

function isBlank(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
}

/**
 * @returns {{path: string, label: string, code: string, message: string}[]} 문제가 없으면 빈 배열
 */
export function checkSchema(schema, value, path = '', label = schema.title ?? path) {
  const errors = [];
  const add = (code, message) => errors.push({ path, label, code, message });

  const actual = typeOf(value);
  const expected = schema.type;
  const typeOk = expected === actual || (expected === 'number' && actual === 'integer');
  if (!typeOk) {
    add('type', `'${label}'의 형식이 맞지 않습니다. (필요: ${expected}, 받은 값: ${actual})`);
    return errors;
  }

  if (schema.enum && !schema.enum.includes(value)) {
    add('enum', `'${label}'은(는) ${schema.enum.join(', ')} 중 하나여야 합니다.`);
  }

  if (expected === 'string') {
    const text = value.trim();
    if (schema.minLength !== undefined && text.length < schema.minLength) {
      add('required', `'${label}'을(를) 입력해 주세요.`);
    } else {
      if (schema.maxLength !== undefined && text.length > schema.maxLength) {
        add('maxLength', `'${label}'이(가) 너무 깁니다. (${text.length}자, 최대 ${schema.maxLength}자)`);
      }
      if (schema.pattern && text !== '' && !new RegExp(schema.pattern).test(text)) {
        const hint = schema.description ? ` (형식: ${schema.description})` : '';
        add('pattern', `'${label}'의 형식이 맞지 않습니다.${hint}`);
      }
    }
  }

  if ((expected === 'integer' || expected === 'number') && schema.minimum !== undefined && value < schema.minimum) {
    add('minimum', `'${label}'은(는) ${schema.minimum} 이상이어야 합니다.`);
  }
  if ((expected === 'integer' || expected === 'number') && schema.maximum !== undefined && value > schema.maximum) {
    add('maximum', `'${label}'은(는) ${schema.maximum} 이하여야 합니다.`);
  }

  if (expected === 'array') {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      add('required', `'${label}'을(를) ${schema.minItems}개 이상 입력해 주세요.`);
    }
    if (schema.maxItems !== undefined && value.length > schema.maxItems) {
      add('maxItems', `'${label}'은(는) ${schema.maxItems}개까지 쓸 수 있습니다. (현재 ${value.length}개)`);
    }
    if (schema.items) {
      value.forEach((item, i) => {
        const itemLabel = `${label} ${i + 1}번째`;
        errors.push(...checkSchema(schema.items, item, `${path}[${i}]`, itemLabel));
      });
    }
  }

  if (expected === 'object') {
    const props = schema.properties ?? {};
    for (const key of schema.required ?? []) {
      if (isBlank(value[key])) {
        const childLabel = props[key]?.title ?? key;
        const prefix = path ? `${label} > ` : '';
        errors.push({
          path: path ? `${path}.${key}` : key,
          label: `${prefix}${childLabel}`,
          code: 'required',
          message: `'${prefix}${childLabel}'을(를) 입력해 주세요.`,
        });
      }
    }
    for (const [key, child] of Object.entries(value)) {
      const childPath = path ? `${path}.${key}` : key;
      if (!(key in props)) {
        if (schema.additionalProperties === false) {
          errors.push({ path: childPath, label: key, code: 'unknown', message: `'${childPath}'은(는) 규격에 없는 항목입니다.` });
        }
        continue;
      }
      if (isBlank(child)) continue; // 필수 누락은 위에서 처리, 선택 항목의 빈 값은 통과
      const prefix = path ? `${label} > ` : '';
      errors.push(...checkSchema(props[key], child, childPath, `${prefix}${props[key].title ?? key}`));
    }
  }

  return errors;
}
