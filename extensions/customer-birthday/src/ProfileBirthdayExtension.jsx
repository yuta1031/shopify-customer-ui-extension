// @ts-nocheck
import {render} from 'preact';
import {useState, useRef, useMemo} from 'preact/hooks';

// [START setup-targets.extension]
export default async () => {
  const {customerId, birthday} = await getCustomerBirthday();

  render(
    <ProfileBirthdayExtension customerId={customerId} birthday={birthday} />,
    document.body
  );
};
// [END setup-targets.extension]

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from(
  {length: CURRENT_YEAR - 1900 + 1},
  (_, i) => String(CURRENT_YEAR - i)
);
const MONTH_OPTIONS = Array.from({length: 12}, (_, i) =>
  String(i + 1).padStart(2, '0')
);

const CUSTOMER_ACCOUNT_GRAPHQL_URL =
  'shopify:customer-account/api/2025-10/graphql.json';

function daysInMonth(year, month) {
  if (!year || !month) return 31;
  return new Date(Number(year), Number(month), 0).getDate();
}

function splitBirthday(birthday) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthday ?? '');
  if (!match) return {year: '', month: '', day: ''};
  return {year: match[1], month: match[2], day: match[3]};
}

function joinBirthday(year, month, day) {
  if (!year || !month || !day) return '';
  return `${year}-${month}-${day}`;
}

function ProfileBirthdayExtension(props) {
  const {i18n} = shopify;
  const modalRef = useRef();
  const [loading, setLoading] = useState(false);
  const [birthday, setBirthday] = useState(props.birthday ?? '');

  const initial = splitBirthday(props.birthday);
  const [year, setYear] = useState(initial.year);
  const [month, setMonth] = useState(initial.month);
  const [day, setDay] = useState(initial.day);

  const dayOptions = useMemo(() => {
    const max = daysInMonth(year, month);
    return Array.from({length: max}, (_, i) => String(i + 1).padStart(2, '0'));
  }, [year, month]);

  const handleMonthChange = (value) => {
    setMonth(value);
    const max = daysInMonth(year, value);
    if (day && Number(day) > max) setDay('');
  };

  const handleYearChange = (value) => {
    setYear(value);
    const max = daysInMonth(value, month);
    if (day && Number(day) > max) setDay('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newBirthday = joinBirthday(year, month, day);
    setLoading(true);
    const updatedBirthday = await setCustomerBirthday(
      props.customerId,
      newBirthday
    );
    setBirthday(updatedBirthday);
    setLoading(false);
    modalRef.current?.hideOverlay();
  };

  const handleCancel = () => {
    const current = splitBirthday(birthday);
    setYear(current.year);
    setMonth(current.month);
    setDay(current.day);
    modalRef.current?.hideOverlay();
  };

  const canSave = Boolean(year && month && day);

  // [START build-extension.ui]
  return (
    <>
      <s-section>
        <s-stack direction="block" gap="large-200">
          <s-heading>
            <s-stack direction="inline" gap="small-100">
              <s-text>{i18n.translate('birthdayCard.heading')}</s-text>
              <s-link
                aria-label={i18n.translate('birthdayCard.edit')}
                command="--show"
                commandFor="profile-birthday-modal"
              >
                <s-icon type="edit" size="small" />
              </s-link>
            </s-stack>
          </s-heading>
          <s-stack direction="block" gap="small-500">
            <s-text color="subdued">
              {i18n.translate('birthdayCard.birthday.label')}
            </s-text>
            <s-text>{birthday}</s-text>
          </s-stack>
          {!birthday && (
            <s-banner status="warning">
              <s-stack direction="block" gap="small-300">
                <s-text>{i18n.translate('birthdayCard.missingWarning')}</s-text>
                <s-button
                  command="--show"
                  commandFor="profile-birthday-modal"
                >
                  {i18n.translate('birthdayCard.inputNow')}
                </s-button>
              </s-stack>
            </s-banner>
          )}
        </s-stack>
      </s-section>

      <s-modal
        id="profile-birthday-modal"
        ref={modalRef}
        heading={i18n.translate('birthdayCard.modalHeading')}
      >
        <s-form onSubmit={handleSubmit}>
          <s-stack direction="block" gap="large">
            <s-stack direction="inline" gap="base">
              <s-select
                label={i18n.translate('birthdayCard.birthday.year')}
                value={year}
                onChange={(e) => handleYearChange(e.currentTarget.value)}
              >
                <s-option value="">
                  {i18n.translate('birthdayCard.birthday.placeholder')}
                </s-option>
                {YEAR_OPTIONS.map((y) => (
                  <s-option key={y} value={y}>
                    {y}
                  </s-option>
                ))}
              </s-select>
              <s-select
                label={i18n.translate('birthdayCard.birthday.month')}
                value={month}
                onChange={(e) => handleMonthChange(e.currentTarget.value)}
              >
                <s-option value="">
                  {i18n.translate('birthdayCard.birthday.placeholder')}
                </s-option>
                {MONTH_OPTIONS.map((m) => (
                  <s-option key={m} value={m}>
                    {String(Number(m))}
                  </s-option>
                ))}
              </s-select>
              <s-select
                label={i18n.translate('birthdayCard.birthday.day')}
                value={day}
                onChange={(e) => setDay(e.currentTarget.value)}
              >
                <s-option value="">
                  {i18n.translate('birthdayCard.birthday.placeholder')}
                </s-option>
                {dayOptions.map((d) => (
                  <s-option key={d} value={d}>
                    {String(Number(d))}
                  </s-option>
                ))}
              </s-select>
            </s-stack>
            <s-stack direction="inline" gap="base" justifyContent="end">
              <s-button
                slot="secondary-actions"
                variant="secondary"
                disabled={loading}
                onClick={handleCancel}
              >
                {i18n.translate('birthdayCard.cancel')}
              </s-button>
              <s-button
                slot="primary-action"
                type="submit"
                variant="primary"
                loading={loading}
                disabled={!canSave}
              >
                {i18n.translate('birthdayCard.save')}
              </s-button>
            </s-stack>
          </s-stack>
        </s-form>
      </s-modal>
    </>
  );
  // [END build-extension.ui]
}

function parseBirthMonth(birthday) {
  if (!birthday) return '';
  const match = /^\d{4}-(\d{2})-\d{2}$/.exec(birthday);
  return match ? match[1] : '';
}

// [START build-extension.get-value]
async function getCustomerBirthday() {
  const response = await fetch(
    CUSTOMER_ACCOUNT_GRAPHQL_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `query birthday($key: String!, $namespace: String!) {
          customer {
            id
            metafield(namespace: $namespace, key: $key) {
              value
            }
          }
        }`,
        variables: {
          key: 'birthday',
          namespace: 'custom',
        },
      }),
    }
  );

  const {data} = await response.json();

  return {
    customerId: data.customer.id,
    birthday: data.customer.metafield?.value,
  };
}
// [END build-extension.get-value]

// [START write-metafield.mutation]
async function setCustomerBirthday(customerId, birthday) {
  const birthMonth = parseBirthMonth(birthday);
  const response = await fetch(
    CUSTOMER_ACCOUNT_GRAPHQL_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `mutation setBirthday($metafields: [MetafieldsSetInput!]!) {
          metafieldsSet(metafields: $metafields) {
            metafields {
              key
              value
            }
            userErrors {
              field
              message
            }
          }
        }`,
        variables: {
          metafields: [
            {
              key: 'birthday',
              namespace: 'custom',
              type: 'date',
              ownerId: customerId,
              value: birthday ?? '',
            },
            {
              key: 'birth_month',
              namespace: 'custom',
              type: 'single_line_text_field',
              ownerId: customerId,
              value: birthMonth,
            },
          ],
        },
      }),
    }
  );

  const {data} = await response.json();

  const birthdayMetafield = data.metafieldsSet.metafields.find(
    (m) => m.key === 'birthday'
  );
  return birthdayMetafield?.value ?? '';
}
// [END write-metafield.mutation]
