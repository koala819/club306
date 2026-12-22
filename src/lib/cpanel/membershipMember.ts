import { NextResponse } from 'next/server';
import supabase from 'backend/config/dbConnect';
import { getMembershipYear } from '@/src/lib/membership/year';

async function confirmMembership(
  id: number,
  year: number = getMembershipYear(),
  helloassoId?: string,
) {
  // L'annee vient de l'URL de retour : on n'accepte que l'annee proposee
  // a la vente ou la precedente (paiement lance juste avant la bascule).
  const current = getMembershipYear();
  if (year !== current && year !== current - 1) {
    year = current;
  }

  try {
    const { error } = await supabase
      .from('memberships')
      .upsert(
        { member_id: id, year, helloasso_id: helloassoId ?? null },
        { onConflict: 'member_id,year' },
      );

    if (error) {
      return false;
    }

    // Compatibilite avec l'ancien champ (lecture par d'autres outils).
    await supabase.from('members').update({ cotisation: true }).eq('id', id);

    return true;
  } catch (error) {
    return false;
  }
}

async function getMemberForCotisation(email: string) {
  try {
    const { data, error } = await supabase
      .from('members')
      .select(
        'first_name, last_name, email, birth_date, address, zip_code, town, phone, id'
      )
      .filter('email', 'eq', email)
      .single();

    if (error) {
      return NextResponse.json({
        status: 306,
        statusText: 'No member with this email',
      });
    }

    return NextResponse.json(data, {
      status: 200,
      statusText: 'Member Info ',
    });
  } catch (error: any) {
    return NextResponse.json({
      status: 416,
      statusText: error.message,
    });
  }
}

export { confirmMembership, getMemberForCotisation };
