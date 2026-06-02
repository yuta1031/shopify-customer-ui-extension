// @ts-nocheck
import {render} from 'preact';
import {useState, useRef} from 'preact/hooks';

// [START setup-targets.extension]
export default async () => {
  const {customerId, gender} = await getCustomerGender();

  render(
    <ProfileGenderExtension customerId={customerId} gender={gender} />,
    document.body
  );
};
// [END setup-targets.extension]

const GENDER_OPTIONS = Object.freeze([
  'male',
  'female',
  'other',
  'prefer_not_to_say',
]);

const CUSTOMER_ACCOUNT_GRAPHQL_URL =
  'shopify:customer-account/api/2025-10/graphql.json';

function ProfileGenderExtension(props) {
  const {i18n} = shopify;
  const modalRef = useRef();
  const [loading, setLoading] = useState(false);
  const [gender, setGender] = useState(props.gender ?? '');
  const [newGender, setNewGender] = useState(gender);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const updatedGender = await setCustomerGender(props.customerId, newGender);
    setGender(updatedGender);
    setLoading(false);
    modalRef.current?.hideOverlay();
  };

  const handleCancel = () => {
    modalRef.current?.hideOverlay();
  };

  const displayGender = gender
    ? i18n.translate(`genderCard.gender.options.${gender}`)
    : '';

  // [START build-extension.ui]
  return (
    <>
      <s-section>
        <s-stack direction="block" gap="large-200">
          <s-heading>
            <s-stack direction="inline" gap="small-100">
              <s-text>{i18n.translate('genderCard.heading')}</s-text>
              <s-link
                aria-label={i18n.translate('genderCard.edit')}
                command="--show"
                commandFor="profile-gender-modal"
              >
                <s-icon type="edit" size="small" />
              </s-link>
            </s-stack>
          </s-heading>
          <s-stack direction="block" gap="small-500">
            <s-text color="subdued">
              {i18n.translate('genderCard.gender.label')}
            </s-text>
            <s-text>{displayGender}</s-text>
          </s-stack>
          {!gender && (
            <s-banner status="warning">
              <s-stack direction="block" gap="small-300">
                <s-text>{i18n.translate('genderCard.missingWarning')}</s-text>
                <s-button
                  command="--show"
                  commandFor="profile-gender-modal"
                >
                  {i18n.translate('genderCard.inputNow')}
                </s-button>
              </s-stack>
            </s-banner>
          )}
        </s-stack>
      </s-section>

      <s-modal
        id="profile-gender-modal"
        ref={modalRef}
        heading={i18n.translate('genderCard.modalHeading')}
      >
        <s-form onSubmit={handleSubmit}>
          <s-stack direction="block" gap="large">
            <s-stack direction="block">
              <s-select
                label={i18n.translate('genderCard.gender.label')}
                placeholder={i18n.translate('genderCard.gender.placeholder')}
                value={newGender}
                onChange={(e) => setNewGender(e.currentTarget.value)}
              >
                {GENDER_OPTIONS.map((option) => (
                  <s-option key={option} value={option}>
                    {i18n.translate(`genderCard.gender.options.${option}`)}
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
                {i18n.translate('genderCard.cancel')}
              </s-button>
              <s-button
                slot="primary-action"
                type="submit"
                variant="primary"
                loading={loading}
              >
                {i18n.translate('genderCard.save')}
              </s-button>
            </s-stack>
          </s-stack>
        </s-form>
      </s-modal>
    </>
  );
  // [END build-extension.ui]
}

// [START build-extension.get-value]
async function getCustomerGender() {
  const response = await fetch(
    CUSTOMER_ACCOUNT_GRAPHQL_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `query gender($key: String!, $namespace: String!) {
          customer {
            id
            metafield(namespace: $namespace, key: $key) {
              value
            }
          }
        }`,
        variables: {
          key: 'gender',
          namespace: 'custom',
        },
      }),
    }
  );

  const {data} = await response.json();

  return {
    customerId: data.customer.id,
    gender: data.customer.metafield?.value,
  };
}
// [END build-extension.get-value]

// [START write-metafield.mutation]
async function setCustomerGender(customerId, gender) {
  const response = await fetch(
    CUSTOMER_ACCOUNT_GRAPHQL_URL,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `mutation setGender($metafields: [MetafieldsSetInput!]!) {
          metafieldsSet(metafields: $metafields) {
            metafields {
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
              key: 'gender',
              namespace: 'custom',
              type: 'single_line_text_field',
              ownerId: customerId,
              value: gender ?? '',
            },
          ],
        },
      }),
    }
  );

  const {data} = await response.json();

  return data.metafieldsSet.metafields[0].value;
}
// [END write-metafield.mutation]
